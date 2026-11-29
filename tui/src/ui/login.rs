use crate::app::App;
use ratatui::Frame;
use ratatui::layout::{Constraint, Direction, Layout, Rect};
use ratatui::style::{Color, Modifier, Style};
use ratatui::text::{Line, Span};
use ratatui::widgets::{Block, Borders, Paragraph};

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
    let title = Paragraph::new(Line::from(Span::styled(
        "  🚀 Milestone TUI  —  Login",
        Style::default().fg(Color::Cyan).add_modifier(Modifier::BOLD),
    )))
    .block(Block::default().borders(Borders::ALL).border_style(Style::default().fg(Color::Cyan)));
    f.render_widget(title, chunks[0]);

    // Login form
    let password_display: String = "*".repeat(app.login_password.len());
    let focus = if app.login_field == 0 { "Email" } else { "Password" };

    let email_line = Line::from(Span::styled(
        format!(
            "  Email:     {}",
            if app.login_email.is_empty() {
                "(empty)".to_string()
            } else {
                app.login_email.clone()
            }
        ),
        Style::default().fg(if focus == "Email" { Color::Yellow } else { Color::White }),
    ));
    let password_line = Line::from(Span::styled(
        format!(
            "  Password:  {}",
            if app.login_password.is_empty() {
                "(empty)".to_string()
            } else {
                password_display
            }
        ),
        Style::default().fg(if focus == "Password" { Color::Yellow } else { Color::White }),
    ));

    let mut content = vec![
        Line::from(""),
        Line::from(Span::styled("  Sign in to Milestone", Style::default().fg(Color::White))),
        Line::from(""),
        email_line,
        password_line,
        Line::from(""),
    ];

    if let Some(ref err) = app.login_error {
        content.push(Line::from(Span::styled(
            format!("  ✗ {}", err),
            Style::default().fg(Color::Red),
        )));
        content.push(Line::from(""));
    }

    if let Some(ref msg) = app.status_message {
        content.push(Line::from(Span::styled(
            format!("  {}", msg),
            Style::default().fg(Color::Green),
        )));
        content.push(Line::from(""));
    }

    let form = Paragraph::new(content);
    f.render_widget(form, chunks[1]);

    // Footer
    let footer = Paragraph::new(Line::from(Span::styled(
        format!(
            "  [Tab] toggle field  [Enter] login  [Ctrl-C] quit  —  focus: {}",
            focus
        ),
        Style::default().fg(Color::DarkGray),
    )));
    f.render_widget(footer, chunks[2]);

    // Error area
    if let Some(ref err) = app.error_message {
        let err_para = Paragraph::new(Line::from(Span::styled(
            format!("  Error: {}", err),
            Style::default().fg(Color::Red),
        )));
        f.render_widget(err_para, chunks[3]);
    }
}
