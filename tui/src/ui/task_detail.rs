use crate::app::{App, TaskPriority, TaskStatus};
use ratatui::Frame;
use ratatui::layout::{Constraint, Direction, Layout, Rect};
use ratatui::style::{Color, Modifier, Style};
use ratatui::text::{Line, Span};
use ratatui::widgets::{Block, Borders, Paragraph, Wrap};

pub fn draw(f: &mut Frame, app: &App, area: Rect) {
    let chunks = Layout::default()
        .direction(Direction::Vertical)
        .constraints([
            Constraint::Length(3),  // title
            Constraint::Length(6),  // metadata
            Constraint::Min(2),     // description
            Constraint::Min(2),     // comments
            Constraint::Length(3),  // footer
        ])
        .split(area);

    // Title
    let task = app.task_detail.as_ref();
    let task_title = task.as_ref().map(|t| t.title.as_str()).unwrap_or("Unknown");
    let task_id = task.as_ref().map(|t| t.task_id.as_str()).unwrap_or("?");
    let title = Paragraph::new(Line::from(vec![
        Span::styled("  🚀 Milestone  ", Style::default().fg(Color::Cyan).add_modifier(Modifier::BOLD)),
        Span::styled(format!("Task {}  ", task_id), Style::default().fg(Color::White)),
        Span::styled(
            task_title.to_string(),
            Style::default().fg(Color::White).add_modifier(Modifier::BOLD),
        ),
    ]))
    .block(Block::default().borders(Borders::ALL).border_style(Style::default().fg(Color::Cyan)));
    f.render_widget(title, chunks[0]);

    if let Some(t) = &app.task_detail {
        let status = TaskStatus::from_str(&t.status);
        let priority = TaskPriority::from_str(&t.priority);

        let assignee = t
            .assignee_name
            .as_deref()
            .or(t.assignee.as_ref().map(|u| u.name.as_str()))
            .unwrap_or("Unassigned");
        let creator = t
            .creator_name
            .as_deref()
            .or(t.creator.as_ref().map(|u| u.name.as_str()))
            .unwrap_or("Unknown");

        let meta_lines = vec![
            Line::from(vec![
                Span::styled(format!("  Status: {}  ", status.label()), Style::default().fg(Color::Yellow)),
                Span::styled(format!("Priority: {}  ", priority.label()), Style::default().fg(Color::Rgb(0xf9, 0x73, 0x16))),
                Span::styled(format!("Assignee: {}  ", assignee), Style::default().fg(Color::White)),
                Span::styled(format!("Creator: {}", creator), Style::default().fg(Color::DarkGray)),
            ]),
            Line::from(vec![
                Span::styled(
                    if t.label_names.is_empty() {
                        "  Labels: (none)".to_string()
                    } else {
                        format!("  Labels: {}", t.label_names.join(", "))
                    },
                    Style::default().fg(Color::Magenta),
                ),
            ]),
        ];

        let meta_para = Paragraph::new(meta_lines)
            .block(Block::default().title("  Metadata").borders(Borders::ALL));
        f.render_widget(meta_para, chunks[1]);

        // Description
        let desc = t.description.as_deref().unwrap_or("No description.");
        let desc_lines = vec![
            Line::from(Span::styled("  Description", Style::default().fg(Color::Cyan).add_modifier(Modifier::BOLD))),
            Line::from(Span::styled(desc, Style::default().fg(Color::White))),
        ];
        let desc_para = Paragraph::new(desc_lines)
            .wrap(Wrap { trim: false })
            .block(Block::default().title("  Details").borders(Borders::ALL));
        f.render_widget(desc_para, chunks[2]);
    }

    // Comments
    let comment_lines: Vec<Line> = app
        .task_comments
        .iter()
        .map(|c| {
            let author = c.user.as_ref().map(|u| u.name.as_str()).unwrap_or("Unknown");
            Line::from(vec![
                Span::styled(format!("  {}:", author), Style::default().fg(Color::Cyan).add_modifier(Modifier::BOLD)),
                Span::styled(format!(" {}", c.content), Style::default().fg(Color::White)),
            ])
        })
        .collect();

    let comments_title = if app.task_comment_mode {
        "  Comments  [press Enter to send, Esc to cancel]"
    } else {
        "  Comments"
    };

    let mut content = comment_lines;
    if content.is_empty() {
        content.push(Line::from(Span::styled(
            "  No comments yet",
            Style::default().fg(Color::DarkGray),
        )));
    }

    let comments_para = Paragraph::new(content)
        .block(Block::default().title(comments_title).borders(Borders::ALL))
        .wrap(Wrap { trim: false });
    f.render_widget(comments_para, chunks[3]);

    // Footer
    let timer_info = if let Some(timer) = &app.active_timer {
        format!("  ⏱ Timer: {}  ", timer.task.as_ref().map(|t| t.title.as_str()).unwrap_or("Unknown"))
    } else {
        "  No timer running".to_string()
    };

    let footer = if app.task_comment_mode {
        format!(
            "  [Enter] send  [Esc] cancel  |  Comment: \"{}\"",
            app.task_comment_input
        )
    } else {
        format!("  q: back  c: comment  t: timer  |  {}", timer_info)
    };

    let footer_para = Paragraph::new(Line::from(Span::styled(
        footer,
        Style::default().fg(Color::DarkGray),
    )));
    f.render_widget(footer_para, chunks[4]);
}
