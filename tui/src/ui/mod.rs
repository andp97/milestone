pub mod board;
pub mod login;
pub mod projects;
pub mod task_detail;
pub mod timer;
pub mod workspaces;

use crate::app::{App, Screen};
use ratatui::Frame;

pub fn draw(f: &mut Frame, app: &App) {
    let area = f.area();
    match app.screen {
        Screen::Login => login::draw(f, app, area),
        Screen::WorkspaceList => workspaces::draw(f, app, area),
        Screen::ProjectList => projects::draw(f, app, area),
        Screen::Board => board::draw(f, app, area),
        Screen::TaskDetail => task_detail::draw(f, app, area),
        Screen::Timer => timer::draw(f, app, area),
    }
}
