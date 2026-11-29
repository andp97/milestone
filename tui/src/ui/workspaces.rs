use crate::app::App;
use ratatui::Frame;
use ratatui::layout::{Constraint, Direction, Layout, Rect};
use ratatui::style::{Color, Modifier, Style};
use ratatui::text::{Line, Span};
use ratatui::widgets::{Block, Borders, List, ListItem, Paragraph};

pub fn draw(f: &mut Frame, app: &App, area: Rect) {
    let chunks = Layout::default()
        .direction(Direction::Vertical)
        .constraints([
            Constraint::Length(3),
            Constraint::Min(5),
            Constraint::Length(3),
            Constraint::Length(3),
        ])
        .split(area);

    // Title
    let user_name = app.user.as_ref().map(|u| u.name.as_str()).unwrap_or("Unknown");
    let title = Paragraph::new(Line::from(vec![
        Span::styled("  🚀 Milestone  ", Style::default().fg(Color::Cyan).add_modifier(Modifier::BOLD)),
        Span::styled(format!("Workspaces  |  user: {}", user_name), Style::default().fg(Color::White)),
    ]))
    .block(Block::default().borders(Borders::ALL).border_style(Style::default().fg(Color::Cyan)));
    f.render_widget(title, chunks[0]);

    // Workspace list
    let items: Vec<ListItem> = app
        .workspaces
        .iter()
        .map(|ws| {
            let role = match ws.role.as_str() {
                "OWNER" => " [OWNER]",
                "ADMIN" => " [ADMIN]",
                _ => " [MEMBER]",
            };
            let count = ws.projects.len();
            ListItem::new(Line::from(vec![
                Span::styled(
                    format!("  {}", ws.name),
                    Style::default().fg(Color::White).add_modifier(Modifier::BOLD),
                ),
                Span::styled(role.to_string(), Style::default().fg(Color::Yellow)),
                Span::styled(
                    format!("  —  {} project(s)", count),
                    Style::default().fg(Color::DarkGray),
                ),
            ]))
        })
        .collect();

    let list = List::new(items)
        .block(
            Block::default()
                .title("  Workspaces")
                .borders(Borders::ALL)
                .border_style(Style::default().fg(Color::White)),
        )
        .highlight_style(Style::default().fg(Color::Black).bg(Color::Cyan))
        .highlight_symbol("  ▶ ");

    f.render_widget(list, chunks[1]);

    // Status bar
    let status = if let Some(ref msg) = app.status_message {
        format!("  {}", msg)
    } else if app.workspaces.is_empty() {
        "  No workspaces found".to_string()
    } else {
        "  j/k: navigate  Enter: select  q: quit".to_string()
    };

    let status_para = Paragraph::new(Line::from(Span::styled(
        status,
        Style::default().fg(Color::DarkGray),
    )));
    f.render_widget(status_para, chunks[2]);

    // Error
    if let Some(ref err) = app.error_message {
        let err_para = Paragraph::new(Line::from(Span::styled(
            format!("  Error: {}", err),
            Style::default().fg(Color::Red),
        )));
        f.render_widget(err_para, chunks[3]);
    }
}
