mod api;
mod app;
mod config;
mod ui;

use anyhow::Result;
use crossterm::{
    event::{self, Event, KeyCode, KeyEventKind, KeyModifiers},
    terminal::{disable_raw_mode, enable_raw_mode, EnterAlternateScreen, LeaveAlternateScreen},
    execute,
};
use ratatui::Terminal;

use app::{Action, App, Screen};
use config::Config;

#[tokio::main]
async fn main() -> Result<()> {
    let config = Config::load()?;
    let mut app = App::new(config);

    // Try to auto-login if we have a session
    if let Some(ref session) = app.session_cookie {
        match app.api.login_with_session(session).await {
            Ok(user) => {
                app.user = Some(user);
                app.load_workspaces().await?;
                app.screen = Screen::WorkspaceList;
            }
            Err(_) => {
                app.session_cookie = None;
                app.api = api::ApiClient::new(app.config.base_url.clone(), None);
            }
        }
    }

    // Setup terminal
    enable_raw_mode()?;
    let mut stdout = std::io::stdout();
    execute!(stdout, EnterAlternateScreen)?;
    let backend = ratatui::backend::CrosstermBackend::new(stdout);
    let mut terminal = Terminal::new(backend)?;

    // Main loop
    let result = run(&mut terminal, &mut app).await;
    result?;

    // Cleanup
    disable_raw_mode()?;
    execute!(terminal.backend_mut(), LeaveAlternateScreen)?;
    terminal.size()?;

    Ok(())
}

async fn run(
    terminal: &mut Terminal<ratatui::backend::CrosstermBackend<std::io::Stdout>>,
    app: &mut App,
) -> Result<()> {
    loop {
        terminal.draw(|f| ui::draw(f, app))?;

        if event::poll(std::time::Duration::from_millis(500))? {
            if let Event::Key(key) = event::read()? {
                if key.kind != KeyEventKind::Press {
                    continue;
                }
                let quit = key.modifiers.contains(KeyModifiers::CONTROL)
                    && key.code == KeyCode::Char('c');

                let action = app.handle_key(key);

                match action {
                    Action::Quit => return Ok(()),
                    Action::Login => {
                        if let Err(e) = app.do_login().await {
                            app.login_error = Some(e.to_string());
                        }
                    }
                    Action::Logout => {
                        app.do_logout();
                    }
                    Action::CreateTask => {
                        if let Err(e) = app.create_new_task().await {
                            app.error_message = Some(e.to_string());
                        }
                    }
                    Action::DeleteTask => {
                        if let Some(task_id) = app.pending_delete.take() {
                            if let Err(e) = app.delete_task(&task_id).await {
                                app.error_message = Some(e.to_string());
                            }
                        }
                    }
                    Action::AddComment => {
                        if let Some((task_id, content)) = app.pending_comment.take() {
                            if let Err(e) = app.add_comment(&task_id, &content).await {
                                app.error_message = Some(e.to_string());
                            }
                        }
                    }
                    Action::AdvanceStatus => {
                        if let Some(task_id) = app.pending_status_task.take() {
                            if let Some(task) = app.tasks.iter().find(|t| t.id == task_id).cloned() {
                                if let Err(e) = app.toggle_status(&task).await {
                                    app.error_message = Some(e.to_string());
                                }
                            }
                        }
                    }
                    Action::Refresh => {
                        if let (Some(ws_slug), Some(proj)) =
                            (app.active_workspace_slug.clone(), app.active_project.clone())
                        {
                            app.load_tasks(&ws_slug, &proj).await?;
                        }
                    }
                    Action::RefreshProjects => {
                        app.load_projects().await?;
                    }
                    Action::StopTimer => {
                        match app.api.stop_timer().await {
                            Ok(_) => {
                                app.active_timer = None;
                                app.status_message = Some("Timer stopped".into());
                            }
                            Err(e) => {
                                app.error_message = Some(e.to_string());
                            }
                        }
                    }
                    Action::StartTimer => {
                        let task_id = if let Some(id) = app.pending_timer_task.take() {
                            id
                        } else {
                            match app.selected_task() {
                                Some(task) => task.id.clone(),
                                None => {
                                    app.error_message =
                                        Some("No task selected".into());
                                    continue;
                                }
                            }
                        };
                        match app.api.start_timer(&task_id, None).await {
                            Ok(entry) => {
                                let tid = entry.task_id;
                                let title = app
                                    .tasks
                                    .iter()
                                    .find(|t| t.id == tid)
                                    .map(|t| t.title.clone())
                                    .unwrap_or_default();
                                app.active_timer = Some(api::ActiveTimer {
                                    id: entry.id,
                                    task_id: tid.clone(),
                                    start_time: entry.start_time,
                                    task: Some(api::TaskSummary {
                                        id: tid,
                                        title,
                                    }),
                                });
                                app.status_message = Some("Timer started".into());
                            }
                            Err(e) => {
                                app.error_message = Some(e.to_string());
                            }
                        }
                    }
                    Action::Noop => {}
                }

                if quit {
                    return Ok(());
                }
            }
        }
    }
}
