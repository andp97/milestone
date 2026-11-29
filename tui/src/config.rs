use anyhow::Result;
use serde::Serialize;
use std::fs;
use std::path::{Path, PathBuf};

#[derive(Debug, Clone, Serialize)]
pub struct Config {
    #[serde(default = "default_base_url")]
    pub base_url: String,
    #[serde(skip)]
    pub session_cookie: Option<String>,
    #[serde(default)]
    pub username: Option<String>,
}

fn default_base_url() -> String {
    "http://localhost:5173".to_string()
}

impl Config {
    pub fn config_path() -> PathBuf {
        let home = std::env::var("HOME").unwrap_or_default();
        Path::new(&home)
            .join(".config")
            .join("milestone")
            .join("config.toml")
    }

    pub fn load() -> Result<Self> {
        let path = Config::config_path();
        if path.exists() {
            let content = fs::read_to_string(&path)?;
            let mut config = Config {
                base_url: default_base_url(),
                session_cookie: None,
                username: None,
            };
            for line in content.lines() {
                let line = line.trim();
                if line.is_empty() || line.starts_with('#') {
                    continue;
                }
                if let Some(val) = line.strip_prefix("base_url = ") {
                    config.base_url = val.trim().trim_matches('"').to_string();
                }
                if let Some(val) = line.strip_prefix("session_cookie = ") {
                    config.session_cookie = Some(val.trim().trim_matches('"').to_string());
                }
                if let Some(val) = line.strip_prefix("username = ") {
                    config.username = Some(val.trim().trim_matches('"').to_string());
                }
            }
            return Ok(config);
        }
        Ok(Config {
            base_url: default_base_url(),
            session_cookie: None,
            username: None,
        })
    }

    pub fn save(&self) -> Result<()> {
        let path = Config::config_path();
        if let Some(parent) = path.parent() {
            fs::create_dir_all(parent)?;
        }
        let mut content = format!("base_url = \"{}\"\n", self.base_url);
        if let Some(ref cookie) = self.session_cookie {
            content.push_str(&format!("session_cookie = \"{}\"\n", cookie));
        }
        fs::write(path, content)?;
        Ok(())
    }

    pub fn clear_session(&mut self) {
        self.session_cookie = None;
        let _ = self.save();
    }
}
