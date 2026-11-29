use anyhow::{anyhow, Result};
use serde::{Deserialize, Serialize};
use std::collections::HashMap;

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct User {
    #[serde(default)]
    pub id: String,
    #[serde(default)]
    pub name: String,
    #[serde(default)]
    pub email: String,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct Workspace {
    pub id: String,
    pub name: String,
    pub slug: String,
    #[serde(default = "default_role")]
    pub role: String,
    #[serde(default)]
    pub projects: Vec<Project>,
}

fn default_role() -> String {
    "MEMBER".to_string()
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct Project {
    pub id: String,
    pub name: String,
    pub slug: String,
    pub identifier: String,
    #[serde(default = "default_color")]
    pub color: String,
    #[serde(default)]
    pub is_public: bool,
}

fn default_color() -> String {
    "#6366f1".to_string()
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct Task {
    pub id: String,
    #[serde(rename = "taskId", default)]
    pub task_id: String,
    #[serde(default)]
    pub number: i32,
    pub title: String,
    #[serde(default)]
    pub description: Option<String>,
    #[serde(default = "default_status")]
    pub status: String,
    #[serde(default = "default_priority")]
    pub priority: String,
    #[serde(default)]
    pub position: f64,
    #[serde(default)]
    pub assignee: Option<User>,
    #[serde(default)]
    pub assignee_name: Option<String>,
    #[serde(default)]
    pub creator: Option<User>,
    #[serde(default)]
    pub creator_name: Option<String>,
    #[serde(default)]
    pub label_names: Vec<String>,
    #[serde(default)]
    pub milestone_name: Option<String>,
    #[serde(default)]
    pub created_at: String,
}

fn default_status() -> String {
    "BACKLOG".to_string()
}

fn default_priority() -> String {
    "NONE".to_string()
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct Comment {
    pub id: String,
    pub task_id: String,
    pub user_id: String,
    pub content: String,
    #[serde(default)]
    pub created_at: String,
    #[serde(default)]
    pub user: Option<User>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct TimeEntry {
    pub id: String,
    pub task_id: String,
    #[serde(default)]
    pub user_id: String,
    pub start_time: String,
    #[serde(default)]
    pub end_time: Option<String>,
    #[serde(default)]
    pub duration: Option<i64>,
    #[serde(default)]
    pub description: Option<String>,
    #[serde(default)]
    pub task: Option<TaskSummary>,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct TaskSummary {
    pub id: String,
    #[serde(default)]
    pub title: String,
}

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct ActiveTimer {
    pub id: String,
    pub task_id: String,
    pub start_time: String,
    #[serde(default)]
    pub task: Option<TaskSummary>,
}

pub struct ApiClient {
    client: reqwest::Client,
    base_url: String,
    session_cookie: Option<String>,
}

impl ApiClient {
    pub fn new(base_url: String, session_cookie: Option<String>) -> Self {
        let client = reqwest::Client::builder()
            .cookie_store(true)
            .build()
            .unwrap_or_else(|_| reqwest::Client::new());

        ApiClient {
            client,
            base_url: base_url.trim_end_matches('/').to_string(),
            session_cookie,
        }
    }

    fn url(&self, path: &str) -> String {
        format!("{}{}", self.base_url, path)
    }

    fn auth_header(&self) -> Option<(String, String)> {
        self.session_cookie
            .as_ref()
            .map(|c| ("Cookie".to_string(), format!("session_id={}", c)))
    }

    pub async fn login_with_session(&self, cookie: &str) -> Result<User> {
        let response = self
            .client
            .get(self.url("/api/workspaces"))
            .header("Cookie", format!("session_id={}", cookie))
            .send()
            .await?;

        if response.status() == 401 {
            return Err(anyhow!("Session expired"));
        }

        // We don't have a /api/user endpoint, so just return a placeholder
        // that we'll fill in later when we get workspaces
        Ok(User {
            id: "unknown".to_string(),
            name: "User".to_string(),
            email: String::new(),
        })
    }

    pub async fn login(&mut self, email: &str, password: &str) -> Result<User> {
        let response = self
            .client
            .post(self.url("/login"))
            .form(&[
                ("email", email.to_string()),
                ("password", password.to_string()),
            ])
            .send()
            .await?;

        // Extract session cookie from Set-Cookie header
        let cookies = response.headers().get_all("set-cookie");
        for cookie_header in cookies.iter() {
            if let Ok(val) = cookie_header.to_str() {
                if val.starts_with("session_id=") {
                    let session_val = val
                        .split(';')
                        .next()
                        .unwrap_or("")
                        .trim();
                    let session_val = session_val
                        .strip_prefix("session_id=")
                        .unwrap_or(session_val);
                    self.session_cookie = Some(session_val.to_string());
                    break;
                }
            }
        }

        if self.session_cookie.is_none() {
            let status = response.status();
            let body = response.text().await.unwrap_or_default();
            return Err(anyhow!(
                "Login failed: {} — {}",
                status,
                body.chars().take(200).collect::<String>()
            ));
        }

        Ok(User {
            id: "unknown".to_string(),
            name: email.split('@').next().unwrap_or(email).to_string(),
            email: email.to_string(),
        })
    }

    pub async fn get_workspaces(&self) -> Result<Vec<Workspace>> {
        let mut request = self.client.get(self.url("/api/workspaces"));
        if let Some((k, v)) = self.auth_header() {
            request = request.header(k, v);
        }
        let response = request.send().await?;
        if !response.status().is_success() {
            let status = response.status();
            let body = response.text().await.unwrap_or_default();
            return Err(anyhow!("Failed to fetch workspaces: {} — {}", status, body));
        }
        Ok(response.json().await?)
    }

    pub async fn get_projects(&self, workspace_slug: &str) -> Result<Vec<Project>> {
        let encoded = url_encode(workspace_slug);
        let path = format!("/api/projects?workspaceSlug={}", encoded);
        let mut request = self.client.get(self.url(&path));
        if let Some((k, v)) = self.auth_header() {
            request = request.header(k, v);
        }
        let response = request.send().await?;
        if !response.status().is_success() {
            let status = response.status();
            let body = response.text().await.unwrap_or_default();
            return Err(anyhow!("Failed to fetch projects: {} — {}", status, body));
        }
        Ok(response.json().await?)
    }

    pub async fn get_tasks(&self, workspace_slug: &str, project_slug: &str) -> Result<Vec<Task>> {
        let enc_ws = url_encode(workspace_slug);
        let enc_proj = url_encode(project_slug);
        let path = format!(
            "/api/projects/{}/tasks?workspaceSlug={}",
            enc_proj, enc_ws
        );
        let mut request = self.client.get(self.url(&path));
        if let Some((k, v)) = self.auth_header() {
            request = request.header(k, v);
        }
        let response = request.send().await?;
        if !response.status().is_success() {
            let status = response.status();
            let body = response.text().await.unwrap_or_default();
            return Err(anyhow!("Failed to fetch tasks: {} — {}", status, body));
        }
        Ok(response.json().await?)
    }

    pub async fn create_task(
        &self,
        project_id: &str,
        title: &str,
        status: &str,
        priority: &str,
        assignee_id: Option<&str>,
    ) -> Result<Task> {
        let mut body: HashMap<&str, serde_json::Value> = HashMap::new();
        body.insert("projectId", serde_json::json!(project_id));
        body.insert("title", serde_json::json!(title));
        body.insert("status", serde_json::json!(status));
        body.insert("priority", serde_json::json!(priority));
        if let Some(aid) = assignee_id {
            body.insert("assigneeId", serde_json::json!(aid));
        }

        let mut request = self.client.post(self.url("/api/tasks")).json(&body);
        if let Some((k, v)) = self.auth_header() {
            request = request.header(k, v);
        }
        let response = request.send().await?;
        if !response.status().is_success() {
            let status = response.status();
            let body_text = response.text().await.unwrap_or_default();
            return Err(anyhow!("Failed to create task: {} — {}", status, body_text));
        }
        Ok(response.json().await?)
    }

    pub async fn update_task(
        &self,
        task_id: &str,
        status: Option<&str>,
        priority: Option<&str>,
        assignee_id: Option<Option<&str>>,
    ) -> Result<Task> {
        let mut body: HashMap<&str, serde_json::Value> = HashMap::new();
        if let Some(s) = status {
            body.insert("status", serde_json::json!(s));
        }
        if let Some(p) = priority {
            body.insert("priority", serde_json::json!(p));
        }
        if let Some(a) = assignee_id {
            body.insert(
                "assigneeId",
                a.map(|v| serde_json::Value::String(v.to_string()))
                    .unwrap_or(serde_json::Value::Null),
            );
        }

        let path = format!("/api/tasks/{}", task_id);
        let mut request = self.client.patch(self.url(&path)).json(&body);
        if let Some((k, v)) = self.auth_header() {
            request = request.header(k, v);
        }
        let response = request.send().await?;
        if !response.status().is_success() {
            let status = response.status();
            let body_text = response.text().await.unwrap_or_default();
            return Err(anyhow!("Failed to update task: {} — {}", status, body_text));
        }
        Ok(response.json().await?)
    }

    pub async fn delete_task(&self, task_id: &str) -> Result<()> {
        let path = format!("/api/tasks/{}", task_id);
        let mut request = self.client.delete(self.url(&path));
        if let Some((k, v)) = self.auth_header() {
            request = request.header(k, v);
        }
        let response = request.send().await?;
        if !response.status().is_success() {
            let status = response.status();
            let body_text = response.text().await.unwrap_or_default();
            return Err(anyhow!("Failed to delete task: {} — {}", status, body_text));
        }
        Ok(())
    }

    pub async fn get_active_timer(&self) -> Result<Option<ActiveTimer>> {
        let mut request = self.client.get(self.url("/api/time"));
        if let Some((k, v)) = self.auth_header() {
            request = request.header(k, v);
        }
        let response = request.send().await?;
        if response.status() == 404 {
            return Ok(None);
        }
        if !response.status().is_success() {
            return Ok(None);
        }
        let text = response.text().await?;
        if text.trim().is_empty() || text == "null" {
            return Ok(None);
        }
        let timer: Option<ActiveTimer> =
            serde_json::from_str(&text).unwrap_or(None);
        Ok(timer)
    }

    pub async fn start_timer(&self, task_id: &str, description: Option<&str>) -> Result<TimeEntry> {
        let mut body: HashMap<&str, serde_json::Value> = HashMap::new();
        body.insert("taskId", serde_json::json!(task_id));
        if let Some(d) = description {
            body.insert("description", serde_json::json!(d));
        }

        let mut request = self
            .client
            .post(self.url("/api/time/start"))
            .json(&body);
        if let Some((k, v)) = self.auth_header() {
            request = request.header(k, v);
        }
        let response = request.send().await?;
        if !response.status().is_success() {
            let status = response.status();
            let body_text = response.text().await.unwrap_or_default();
            return Err(anyhow!("Failed to start timer: {} — {}", status, body_text));
        }
        Ok(response.json().await?)
    }

    pub async fn stop_timer(&self) -> Result<TimeEntry> {
        let mut request = self.client.post(self.url("/api/time/stop"));
        if let Some((k, v)) = self.auth_header() {
            request = request.header(k, v);
        }
        let response = request.send().await?;
        if !response.status().is_success() {
            let status = response.status();
            let body_text = response.text().await.unwrap_or_default();
            return Err(anyhow!("Failed to stop timer: {} — {}", status, body_text));
        }
        Ok(response.json().await?)
    }

    pub async fn add_comment(&self, task_id: &str, content: &str) -> Result<Comment> {
        let body = HashMap::from([
            ("taskId", serde_json::json!(task_id)),
            ("content", serde_json::json!(content)),
        ]);

        let mut request = self.client.post(self.url("/api/comments")).json(&body);
        if let Some((k, v)) = self.auth_header() {
            request = request.header(k, v);
        }
        let response = request.send().await?;
        if !response.status().is_success() {
            let status = response.status();
            let body_text = response.text().await.unwrap_or_default();
            return Err(anyhow!("Failed to add comment: {} — {}", status, body_text));
        }
        Ok(response.json().await?)
    }

    pub fn session_cookie(&self) -> Option<&String> {
        self.session_cookie.as_ref()
    }
}

/// Simple URL path segment encoding
fn url_encode(s: &str) -> String {
    s.chars()
        .map(|c| match c {
            'a'..='z' | 'A'..='Z' | '0'..='9' | '-' | '_' | '.' | '~' => c.to_string(),
            _ => format!("%{:02x}", c as u32 & 0xff),
        })
        .collect()
}
