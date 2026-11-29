use crate::api::{ActiveTimer, ApiClient, Comment, Project, Task, User, Workspace};
use crate::config::Config;
use crossterm::event::{KeyEvent, KeyCode};

#[derive(Debug, Clone, PartialEq)]
pub enum Screen {
    Login,
    WorkspaceList,
    ProjectList,
    Board,
    TaskDetail,
    Timer,
}

#[derive(Debug, Clone, PartialEq)]
pub enum Action {
    Noop,
    Quit,
    Login,
    Logout,
    CreateTask,
    DeleteTask,
    AdvanceStatus,
    Refresh,
    RefreshProjects,
    StartTimer,
    StopTimer,
    AddComment,
}

#[derive(Debug, Clone, PartialEq, Copy)]
pub enum TaskStatus {
    Backlog,
    Todo,
    InProgress,
    InReview,
    Done,
}

impl TaskStatus {
    pub const ALL: &'static [TaskStatus] = &[
        TaskStatus::Backlog,
        TaskStatus::Todo,
        TaskStatus::InProgress,
        TaskStatus::InReview,
        TaskStatus::Done,
    ];

    pub fn from_str(s: &str) -> Self {
        match s {
            "TODO" => TaskStatus::Todo,
            "IN_PROGRESS" => TaskStatus::InProgress,
            "IN_REVIEW" => TaskStatus::InReview,
            "DONE" => TaskStatus::Done,
            _ => TaskStatus::Backlog,
        }
    }

    pub fn as_str(&self) -> &'static str {
        match self {
            TaskStatus::Backlog => "BACKLOG",
            TaskStatus::Todo => "TODO",
            TaskStatus::InProgress => "IN_PROGRESS",
            TaskStatus::InReview => "IN_REVIEW",
            TaskStatus::Done => "DONE",
        }
    }

    pub fn label(&self) -> &'static str {
        match self {
            TaskStatus::Backlog => "Backlog",
            TaskStatus::Todo => "Todo",
            TaskStatus::InProgress => "In Progress",
            TaskStatus::InReview => "In Review",
            TaskStatus::Done => "Done",
        }
    }
}

#[derive(Debug, Clone, PartialEq, Copy)]
pub enum TaskPriority {
    None,
    Low,
    Medium,
    High,
    Urgent,
}

impl TaskPriority {
    pub const ALL: &'static [TaskPriority] = &[
        TaskPriority::None,
        TaskPriority::Low,
        TaskPriority::Medium,
        TaskPriority::High,
        TaskPriority::Urgent,
    ];

    pub fn from_str(s: &str) -> Self {
        match s {
            "LOW" => TaskPriority::Low,
            "MEDIUM" => TaskPriority::Medium,
            "HIGH" => TaskPriority::High,
            "URGENT" => TaskPriority::Urgent,
            _ => TaskPriority::None,
        }
    }

    pub fn as_str(&self) -> &'static str {
        match self {
            TaskPriority::None => "NONE",
            TaskPriority::Low => "LOW",
            TaskPriority::Medium => "MEDIUM",
            TaskPriority::High => "HIGH",
            TaskPriority::Urgent => "URGENT",
        }
    }

    pub fn label(&self) -> &'static str {
        match self {
            TaskPriority::None => "None",
            TaskPriority::Low => "Low",
            TaskPriority::Medium => "Medium",
            TaskPriority::High => "High",
            TaskPriority::Urgent => "Urgent",
        }
    }
}

pub struct App {
    pub config: Config,
    pub api: ApiClient,
    pub session_cookie: Option<String>,
    pub user: Option<User>,

    pub screen: Screen,

    // Login
    pub login_email: String,
    pub login_password: String,
    pub login_error: Option<String>,
    pub login_field: usize, // 0 = email, 1 = password

    // Workspaces
    pub workspaces: Vec<Workspace>,
    pub workspace_index: usize,

    // Projects
    pub projects: Vec<Project>,
    pub project_index: usize,
    pub active_workspace: Option<Workspace>,

    // Board
    pub tasks: Vec<Task>,
    pub active_project: Option<Project>,
    pub active_workspace_slug: Option<String>,
    pub selected_task_index: usize,
    pub task_detail: Option<Task>,
    pub task_comments: Vec<Comment>,
    pub task_comment_input: String,
    pub task_comment_mode: bool,

    // Timer
    pub active_timer: Option<ActiveTimer>,

    // Create task form
    pub create_task_mode: bool,
    pub create_task_title: String,
    pub create_task_status: TaskStatus,
    pub create_task_priority: TaskPriority,
    pub create_task_field: usize, // 0 = title, 1 = status, 2 = priority

    // Pending async operations (used to pass data to main loop)
    pub pending_delete: Option<String>,
    pub pending_comment: Option<(String, String)>,
    pub pending_timer_task: Option<String>,
    pub pending_status_task: Option<String>,

    // Messages
    pub status_message: Option<String>,
    pub error_message: Option<String>,
}

impl App {
    pub fn new(config: Config) -> Self {
        let session = config.session_cookie.clone();
        let api = ApiClient::new(config.base_url.clone(), session.clone());
        App {
            config,
            api,
            session_cookie: session,
            user: None,
            screen: Screen::Login,
            login_email: String::new(),
            login_password: String::new(),
            login_error: None,
            login_field: 0,
            workspaces: Vec::new(),
            workspace_index: 0,
            projects: Vec::new(),
            project_index: 0,
            active_workspace: None,
            tasks: Vec::new(),
            active_project: None,
            active_workspace_slug: None,
            selected_task_index: 0,
            task_detail: None,
            task_comments: Vec::new(),
            task_comment_input: String::new(),
            task_comment_mode: false,
            active_timer: None,
            create_task_mode: false,
            create_task_title: String::new(),
            create_task_status: TaskStatus::Backlog,
            create_task_priority: TaskPriority::None,
            create_task_field: 0,
            pending_delete: None,
            pending_comment: None,
            pending_timer_task: None,
            pending_status_task: None,
            status_message: None,
            error_message: None,
        }
    }

    pub fn selected_task(&self) -> Option<&Task> {
        self.tasks.get(self.selected_task_index)
    }

    // --- Data loading ---

    pub async fn load_workspaces(&mut self) -> anyhow::Result<()> {
        self.status_message = Some("Loading workspaces...".into());
        match self.api.get_workspaces().await {
            Ok(ws) => {
                self.workspaces = ws;
                if !self.workspaces.is_empty() {
                    self.workspace_index = 0;
                }
            }
            Err(e) => {
                self.error_message = Some(e.to_string());
            }
        }
        Ok(())
    }

    pub async fn load_projects(&mut self) -> anyhow::Result<()> {
        let ws_slug = match &self.active_workspace {
            Some(ws) => ws.slug.clone(),
            None => return Ok(()),
        };
        self.status_message = Some("Loading projects...".into());
        match self.api.get_projects(&ws_slug).await {
            Ok(projects) => {
                self.projects = projects;
                if !self.projects.is_empty() {
                    self.project_index = 0;
                }
            }
            Err(e) => {
                self.error_message = Some(e.to_string());
            }
        }
        Ok(())
    }

    pub async fn load_tasks(&mut self, ws_slug: &str, project: &Project) -> anyhow::Result<()> {
        self.status_message = Some("Loading tasks...".into());
        self.active_project = Some(project.clone());
        self.active_workspace_slug = Some(ws_slug.to_string());
        match self.api.get_tasks(ws_slug, &project.slug).await {
            Ok(tasks) => {
                self.tasks = tasks;
                if self.selected_task_index >= self.tasks.len() && !self.tasks.is_empty() {
                    self.selected_task_index = 0;
                }
            }
            Err(e) => {
                self.error_message = Some(e.to_string());
            }
        }
        match self.api.get_active_timer().await {
            Ok(timer) => self.active_timer = timer,
            Err(_) => {}
        }
        Ok(())
    }

    // --- Auth ---

    pub async fn do_login(&mut self) -> anyhow::Result<()> {
        self.login_error = None;
        self.status_message = Some("Signing in...".into());
        let email = self.login_email.clone();
        let password = self.login_password.clone();
        let user = self.api.login(&email, &password).await?;
        self.user = Some(user);
        if let Some(cookie) = self.api.session_cookie() {
            self.session_cookie = Some(cookie.clone());
            self.config.session_cookie = Some(cookie.clone());
            self.config.save().ok();
        }
        self.load_workspaces().await?;
        self.screen = Screen::WorkspaceList;
        Ok(())
    }

    pub fn do_logout(&mut self) {
        self.config.clear_session();
        self.session_cookie = None;
        self.user = None;
        self.api = ApiClient::new(self.config.base_url.clone(), None);
        self.workspaces.clear();
        self.projects.clear();
        self.tasks.clear();
        self.active_timer = None;
        self.screen = Screen::Login;
        self.status_message = Some("Logged out".into());
    }

    // --- Task operations ---

    pub async fn create_new_task(&mut self) -> anyhow::Result<()> {
        if self.create_task_title.trim().is_empty() {
            self.error_message = Some("Title cannot be empty".into());
            return Ok(());
        }
        let project_id = self
            .active_project
            .as_ref()
            .map(|p| p.id.clone())
            .unwrap_or_default();
        let title = self.create_task_title.clone();
        let status = self.create_task_status.as_str().to_string();
        let priority = self.create_task_priority.as_str().to_string();

        let task = self
            .api
            .create_task(&project_id, &title, &status, &priority, None)
            .await?;
        self.tasks.push(task);
        self.create_task_title = String::new();
        self.create_task_status = TaskStatus::Backlog;
        self.create_task_priority = TaskPriority::None;
        self.create_task_mode = false;
        self.status_message = Some("Task created".into());
        Ok(())
    }

    pub async fn toggle_status(&mut self, task: &Task) -> anyhow::Result<()> {
        let current = TaskStatus::from_str(&task.status);
        let idx = TaskStatus::ALL
            .iter()
            .position(|s| *s == current)
            .unwrap_or(0);
        let next = TaskStatus::ALL[(idx + 1) % TaskStatus::ALL.len()];
        self.advance_status(task, &next).await
    }

    pub async fn advance_status(&mut self, task: &Task, new_status: &TaskStatus) -> anyhow::Result<()> {
        let updated = self
            .api
            .update_task(&task.id, Some(new_status.as_str()), None, None)
            .await?;
        self.tasks.retain(|t| t.id != task.id);
        self.tasks.push(updated);
        self.tasks
            .sort_by(|a, b| a.position.partial_cmp(&b.position).unwrap_or(std::cmp::Ordering::Equal));
        self.status_message = Some(format!("{} moved to {}", task.task_id, new_status.label()));
        Ok(())
    }

    pub async fn delete_task(&mut self, task_id: &str) -> anyhow::Result<()> {
        let task_id = task_id.to_string();
        self.api.delete_task(&task_id).await?;
        self.tasks.retain(|t| t.id != task_id);
        if self.selected_task_index >= self.tasks.len() && !self.tasks.is_empty() {
            self.selected_task_index = 0;
        }
        self.status_message = Some("Task deleted".into());
        Ok(())
    }

    pub async fn add_comment(&mut self, task_id: &str, content: &str) -> anyhow::Result<()> {
        if content.trim().is_empty() {
            return Ok(());
        }
        let task_id = task_id.to_string();
        let content = content.to_string();
        let comment = self.api.add_comment(&task_id, &content).await?;
        self.task_comments.push(comment);
        self.task_comment_input.clear();
        self.task_comment_mode = false;
        self.status_message = Some("Comment added".into());
        Ok(())
    }

    // --- Key handling ---

    pub fn handle_key(&mut self, key: KeyEvent) -> Action {
        match self.screen {
            Screen::Login => self.handle_login_key(key),
            Screen::WorkspaceList => self.handle_workspace_key(key),
            Screen::ProjectList => self.handle_project_key(key),
            Screen::Board => self.handle_board_key(key),
            Screen::TaskDetail => self.handle_task_detail_key(key),
            Screen::Timer => self.handle_timer_key(key),
        }
    }

    fn handle_login_key(&mut self, key: KeyEvent) -> Action {
        match key.code {
            KeyCode::Enter => Action::Login,
            KeyCode::Tab => {
                self.login_field = if self.login_field == 0 { 1 } else { 0 };
                Action::Noop
            }
            KeyCode::Backspace => {
                if self.login_field == 0 {
                    self.login_email.pop();
                } else {
                    self.login_password.pop();
                }
                Action::Noop
            }
            KeyCode::Char(c) => {
                if self.login_field == 0 {
                    self.login_email.push(c);
                } else {
                    self.login_password.push(c);
                }
                Action::Noop
            }
            _ => Action::Noop,
        }
    }

    fn handle_workspace_key(&mut self, key: KeyEvent) -> Action {
        match key.code {
            KeyCode::Char('q') => Action::Quit,
            KeyCode::Char('l') => Action::Logout,
            KeyCode::Char('R') => Action::Refresh,
            KeyCode::Up | KeyCode::Char('k') => {
                if !self.workspaces.is_empty() {
                    self.workspace_index = if self.workspace_index == 0 {
                        self.workspaces.len() - 1
                    } else {
                        self.workspace_index - 1
                    };
                }
                Action::Noop
            }
            KeyCode::Down | KeyCode::Char('j') => {
                if !self.workspaces.is_empty()
                    && self.workspace_index < self.workspaces.len() - 1
                {
                    self.workspace_index += 1;
                }
                Action::Noop
            }
            KeyCode::Enter => {
                if self.workspace_index < self.workspaces.len() {
                    let ws = self.workspaces[self.workspace_index].clone();
                    self.active_workspace = Some(ws.clone());
                    self.projects = ws.projects.clone();
                    self.project_index = 0;
                    self.screen = Screen::ProjectList;
                }
                Action::Noop
            }
            _ => Action::Noop,
        }
    }

    fn handle_project_key(&mut self, key: KeyEvent) -> Action {
        match key.code {
            KeyCode::Char('q') => {
                self.screen = Screen::WorkspaceList;
                Action::Noop
            }
            KeyCode::Char('R') => Action::RefreshProjects,
            KeyCode::Up | KeyCode::Char('k') => {
                if !self.projects.is_empty() {
                    self.project_index = if self.project_index == 0 {
                        self.projects.len() - 1
                    } else {
                        self.project_index - 1
                    };
                }
                Action::Noop
            }
            KeyCode::Down | KeyCode::Char('j') => {
                if !self.projects.is_empty() && self.project_index < self.projects.len() - 1 {
                    self.project_index += 1;
                }
                Action::Noop
            }
            KeyCode::Enter => {
                if self.project_index < self.projects.len() {
                    let proj = self.projects[self.project_index].clone();
                    let ws_slug = self
                        .active_workspace
                        .as_ref()
                        .map(|w| w.slug.clone())
                        .unwrap_or_default();
                    self.tasks = Vec::new();
                    self.active_project = Some(proj.clone());
                    self.active_workspace_slug = Some(ws_slug);
                    self.screen = Screen::Board;
                }
                Action::Noop
            }
            _ => Action::Noop,
        }
    }

    fn handle_board_key(&mut self, key: KeyEvent) -> Action {
        if self.create_task_mode {
            return self.handle_create_task_key(key);
        }

        match key.code {
            KeyCode::Char('q') => {
                self.screen = Screen::ProjectList;
                Action::Noop
            }
            KeyCode::Up | KeyCode::Char('k') => {
                if !self.tasks.is_empty() {
                    self.selected_task_index = if self.selected_task_index == 0 {
                        self.tasks.len() - 1
                    } else {
                        self.selected_task_index - 1
                    };
                }
                Action::Noop
            }
            KeyCode::Down | KeyCode::Char('j') => {
                if !self.tasks.is_empty() && self.selected_task_index < self.tasks.len() - 1 {
                    self.selected_task_index += 1;
                }
                Action::Noop
            }
            KeyCode::Enter => {
                if self.selected_task_index < self.tasks.len() {
                    self.task_detail = Some(self.tasks[self.selected_task_index].clone());
                    self.task_comments = Vec::new();
                    self.task_comment_input = String::new();
                    self.task_comment_mode = false;
                    self.screen = Screen::TaskDetail;
                }
                Action::Noop
            }
            KeyCode::Char('n') => {
                self.create_task_mode = true;
                self.create_task_title = String::new();
                self.create_task_status = TaskStatus::Backlog;
                self.create_task_priority = TaskPriority::None;
                self.create_task_field = 0;
                Action::Noop
            }
            KeyCode::Char('R') => Action::Refresh,
            KeyCode::Char('T') => {
                self.screen = Screen::Timer;
                Action::Noop
            }
            KeyCode::Char('t') => {
                if self.active_timer.is_some() {
                    Action::StopTimer
                } else {
                    Action::StartTimer
                }
            }
            KeyCode::Char('s') => {
                if let Some(task) = self.selected_task().cloned() {
                    self.pending_status_task = Some(task.id);
                    return Action::AdvanceStatus;
                }
                Action::Noop
            }
            KeyCode::Char('d') => {
                if let Some(task) = self.selected_task().cloned() {
                    let id = task.id.clone();
                    // Store the task to delete in task_detail temporarily
                    self.pending_delete = Some(id);
                    return Action::DeleteTask;
                }
                Action::Noop
            }
            _ => Action::Noop,
        }
    }

    fn handle_create_task_key(&mut self, key: KeyEvent) -> Action {
        match key.code {
            KeyCode::Enter => Action::CreateTask,
            KeyCode::Esc => {
                self.create_task_mode = false;
                Action::Noop
            }
            KeyCode::Tab => {
                self.create_task_field = (self.create_task_field + 1) % 3;
                Action::Noop
            }
            KeyCode::Backspace => {
                if self.create_task_field == 0 {
                    self.create_task_title.pop();
                } else if self.create_task_field == 1 {
                    let idx = TaskStatus::ALL
                        .iter()
                        .position(|s| *s == self.create_task_status)
                        .unwrap_or(0);
                    self.create_task_status =
                        TaskStatus::ALL[(idx + TaskStatus::ALL.len() - 1) % TaskStatus::ALL.len()];
                } else {
                    let idx = TaskPriority::ALL
                        .iter()
                        .position(|p| *p == self.create_task_priority)
                        .unwrap_or(0);
                    self.create_task_priority =
                        TaskPriority::ALL[(idx + TaskPriority::ALL.len() - 1) % TaskPriority::ALL.len()];
                }
                Action::Noop
            }
            KeyCode::Char(c) => {
                if self.create_task_field == 0 {
                    self.create_task_title.push(c);
                } else if self.create_task_field == 1 {
                    let idx = TaskStatus::ALL
                        .iter()
                        .position(|s| *s == self.create_task_status)
                        .unwrap_or(0);
                    self.create_task_status = TaskStatus::ALL[(idx + 1) % TaskStatus::ALL.len()];
                } else {
                    let idx = TaskPriority::ALL
                        .iter()
                        .position(|p| *p == self.create_task_priority)
                        .unwrap_or(0);
                    self.create_task_priority =
                        TaskPriority::ALL[(idx + 1) % TaskPriority::ALL.len()];
                }
                Action::Noop
            }
            _ => Action::Noop,
        }
    }

    fn handle_task_detail_key(&mut self, key: KeyEvent) -> Action {
        if self.task_comment_mode {
            match key.code {
                KeyCode::Enter => {
                    if let Some(task) = &self.task_detail {
                        let id = task.id.clone();
                        let content = self.task_comment_input.clone();
                        // Signal the main loop to add the comment
                        self.pending_comment = Some((id, content));
                        return Action::AddComment;
                    }
                }
                KeyCode::Esc => {
                    self.task_comment_mode = false;
                    return Action::Noop;
                }
                KeyCode::Backspace => {
                    self.task_comment_input.pop();
                    return Action::Noop;
                }
                KeyCode::Char(c) => {
                    self.task_comment_input.push(c);
                    return Action::Noop;
                }
                _ => {}
            }
        }

        match key.code {
            KeyCode::Char('q') | KeyCode::Esc => {
                self.screen = Screen::Board;
                Action::Noop
            }
            KeyCode::Char('c') => {
                self.task_comment_mode = true;
                self.task_comment_input = String::new();
                Action::Noop
            }
            KeyCode::Char('t') => {
                // Toggle timer from task detail
                if self.active_timer.is_some() {
                    Action::StopTimer
                } else if let Some(task) = &self.task_detail {
                    let id = task.id.clone();
                    self.pending_timer_task = Some(id);
                    Action::StartTimer
                } else {
                    Action::Noop
                }
            }
            _ => Action::Noop,
        }
    }

    fn handle_timer_key(&mut self, key: KeyEvent) -> Action {
        match key.code {
            KeyCode::Char('q') | KeyCode::Esc => {
                self.screen = Screen::Board;
                Action::Noop
            }
            KeyCode::Char('s') => Action::StopTimer,
            _ => Action::Noop,
        }
    }
}
