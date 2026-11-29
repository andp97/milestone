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
    let ws_name = app
        .active_workspace
        .as_ref()
        .map(|w| w.name.as_str())
        .unwrap_or("?");
    let title = Paragraph::new(Line::from(vec![
        Span::styled("  🚀 Milestone  ", Style::default().fg(Color::Cyan).add_modifier(Modifier::BOLD)),
        Span::styled(format!("{}  ", ws_name), Style::default().fg(Color::White)),
        Span::styled("Projects", Style::default().fg(Color::White)),
    ]))
    .block(Block::default().borders(Borders::ALL).border_style(Style::default().fg(Color::Cyan)));
    f.render_widget(title, chunks[0]);

    // Project list
    let items: Vec<ListItem> = app
        .projects
        .iter()
        .map(|p| {
            ListItem::new(Line::from(vec![
                Span::styled(
                    format!("  {}", p.name),
                    Style::default().fg(Color::White).add_modifier(Modifier::BOLD),
                ),
                Span::styled(
                    format!("  [{}]", p.identifier),
                    Style::default().fg(Color::DarkGray),
                ),
            ]))
        })
        .collect();

    let list = List::new(items)
        .block(
            Block::default()
                .title(format!("  Projects in {}", ws_name))
                .borders(Borders::ALL)
                .border_style(Style::default().fg(Color::White)),
        )
        .highlight_style(Style::default().fg(Color::Black).bg(Color::Cyan))
        .highlight_symbol("  ▶ ");

    f.render_widget(list, chunks[1]);

    // Status bar
    let status = if let Some(ref msg) = app.status_message {
        format!("  {}", msg)
    } else if app.projects.is_empty() {
        "  No projects found in this workspace".to_string()
    } else {
        "  j/k: navigate  Enter: open board  q: back".to_string()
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
