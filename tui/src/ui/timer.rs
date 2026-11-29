use crate::app::App;
use ratatui::Frame;
use ratatui::layout::{Constraint, Direction, Layout, Rect};
use ratatui::style::{Color, Modifier, Style};
use ratatui::text::{Line, Span};
use ratatui::widgets::{Block, Borders, Paragraph, Wrap};

pub fn draw(f: &mut Frame, app: &App, area: Rect) {
    let chunks = Layout::default()
        .direction(Direction::Vertical)
        .constraints([
            Constraint::Length(3),
            Constraint::Min(5),
            Constraint::Length(3),
        ])
        .split(area);

    // Title
    let title = Paragraph::new(Line::from(Span::styled(
        "  🚀 Milestone  —  Timer",
        Style::default().fg(Color::Cyan).add_modifier(Modifier::BOLD),
    )))
    .block(Block::default().borders(Borders::ALL).border_style(Style::default().fg(Color::Cyan)));
    f.render_widget(title, chunks[0]);

    // Timer display
    let content = if let Some(timer) = &app.active_timer {
        let task_title = timer
            .task
            .as_ref()
            .map(|t| t.title.as_str())
            .unwrap_or("Unknown task");
        let start_time = &timer.start_time;

        vec![
            Line::from(Span::styled(
                "  ⏱  Timer is RUNNING",
                Style::default().fg(Color::Green).add_modifier(Modifier::BOLD),
            )),
            Line::from(""),
            Line::from(Span::styled(format!("  Task: {}", task_title), Style::default().fg(Color::White))),
            Line::from(Span::styled(format!("  Started: {}", start_time), Style::default().fg(Color::DarkGray))),
            Line::from(""),
            Line::from(Span::styled("  Press q to go back to board", Style::default().fg(Color::DarkGray))),
        ]
    } else {
        vec![
            Line::from(Span::styled("  No timer running", Style::default().fg(Color::Yellow))),
            Line::from(""),
            Line::from(Span::styled(
                "  To start a timer, select a task from the board and press 't'.",
                Style::default().fg(Color::DarkGray),
            )),
            Line::from(""),
            Line::from(Span::styled("  Press q to go back to board", Style::default().fg(Color::DarkGray))),
        ]
    };

    let timer_box = Paragraph::new(content)
        .block(Block::default().title("  Time Tracking").borders(Borders::ALL))
        .wrap(Wrap { trim: false });
    f.render_widget(timer_box, chunks[1]);

    // Footer
    let footer = Paragraph::new(Line::from(Span::styled(
        "  q: back to board",
        Style::default().fg(Color::DarkGray),
    )));
    f.render_widget(footer, chunks[2]);
}
