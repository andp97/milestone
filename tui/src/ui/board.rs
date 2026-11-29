use crate::app::{App, TaskPriority, TaskStatus};
use crate::api::Task;
use ratatui::Frame;
use ratatui::layout::{Constraint, Direction, Layout, Rect};
use ratatui::style::{Color, Modifier, Style};
use ratatui::text::{Line, Span};
use ratatui::widgets::{Block, Borders, List, ListItem, Paragraph};

fn status_color(status: &TaskStatus) -> Color {
    match status {
        TaskStatus::Backlog => Color::Gray,
        TaskStatus::Todo => Color::Blue,
        TaskStatus::InProgress => Color::Yellow,
        TaskStatus::InReview => Color::Magenta,
        TaskStatus::Done => Color::Green,
    }
}

fn priority_color(p: &TaskPriority) -> Color {
    match p {
        TaskPriority::None => Color::Gray,
        TaskPriority::Low => Color::Green,
        TaskPriority::Medium => Color::Yellow,
        TaskPriority::High => Color::Rgb(0xf9, 0x73, 0x16),
        TaskPriority::Urgent => Color::Red,
    }
}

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
    let proj_name = app
        .active_project
        .as_ref()
        .map(|p| p.name.as_str())
        .unwrap_or("?");
    let proj_id = app
        .active_project
        .as_ref()
        .map(|p| p.identifier.as_str())
        .unwrap_or("?");
    let title = Paragraph::new(Line::from(vec![
        Span::styled("  🚀 Milestone  ", Style::default().fg(Color::Cyan).add_modifier(Modifier::BOLD)),
        Span::styled(format!("{} [{}]  ", proj_name, proj_id), Style::default().fg(Color::White)),
        Span::styled(format!("{} tasks", app.tasks.len()), Style::default().fg(Color::DarkGray)),
    ]))
    .block(Block::default().borders(Borders::ALL).border_style(Style::default().fg(Color::Cyan)));
    f.render_widget(title, chunks[0]);

    // Group tasks by status
    let mut status_groups: Vec<(TaskStatus, Vec<&Task>)> = TaskStatus::ALL
        .iter()
        .map(|s| (*s, Vec::new()))
        .collect();

    for task in &app.tasks {
        let status = TaskStatus::from_str(&task.status);
        if let Some(group) = status_groups.iter_mut().find(|(s, _)| *s == status) {
            group.1.push(task);
        }
    }

    // Build flat list with section headers
    let mut items: Vec<ListItem> = Vec::new();
    let mut global_index: usize = 0;

    for (status, tasks) in &status_groups {
        let header = format!("  {}  ({})", status.label(), tasks.len());
        items.push(ListItem::new(Line::from(Span::styled(
            header,
            Style::default().fg(status_color(status)).add_modifier(Modifier::BOLD),
        ))));

        for task in tasks {
            let priority = TaskPriority::from_str(&task.priority);
            let priority_str = if priority == TaskPriority::None {
                String::new()
            } else {
                format!("  [{}]", priority.label())
            };

            let assignee = task
                .assignee_name
                .as_deref()
                .or(task.assignee.as_ref().map(|u| u.name.as_str()))
                .unwrap_or("Unassigned");

            let is_selected = global_index == app.selected_task_index;
            global_index += 1;

            let name_style = if is_selected {
                Style::default().fg(Color::Black)
            } else {
                Style::default().fg(Color::White)
            };

            let mut spans = vec![
                Span::styled(
                    format!("    {}  ", task.task_id),
                    Style::default().fg(Color::DarkGray),
                ),
                Span::styled(task.title.clone(), name_style),
                Span::styled(
                    format!("  {}", assignee),
                    Style::default().fg(Color::DarkGray),
                ),
            ];

            if !priority_str.is_empty() {
                spans.push(Span::styled(priority_str, Style::default().fg(priority_color(&priority))));
            }

            items.push(ListItem::new(Line::from(spans)));
        }
        items.push(ListItem::new(""));
    }

    let list = List::new(items)
        .block(
            Block::default()
                .title(format!("  Kanban Board — {}", proj_name))
                .borders(Borders::ALL)
                .border_style(Style::default().fg(Color::White)),
        )
        .highlight_style(Style::default().fg(Color::Black).bg(Color::Cyan));

    f.render_widget(list, chunks[1]);

    // Timer bar
    let timer_text = if let Some(timer) = &app.active_timer {
        let task_title = timer
            .task
            .as_ref()
            .map(|t| t.title.as_str())
            .unwrap_or("Unknown task");
        format!("  ⏱  Timer running on: {}", task_title)
    } else {
        "  No timer running".to_string()
    };

    let timer_color = if app.active_timer.is_some() {
        Color::Green
    } else {
        Color::DarkGray
    };

    let timer_para = Paragraph::new(Line::from(Span::styled(
        timer_text,
        Style::default().fg(timer_color),
    )));
    f.render_widget(timer_para, chunks[2]);

    // Footer
    let footer = if app.create_task_mode {
        let status = app.create_task_status.label();
        let priority = app.create_task_priority.label();
        let field_name = match app.create_task_field {
            0 => "title",
            1 => "status",
            _ => "priority",
        };
        format!(
            "  [n] new task mode — {}=\"{}\"  status={}  priority={}  [Tab] next  [Enter] create  [Esc] cancel",
            field_name,
            if app.create_task_field == 0 {
                &app.create_task_title
            } else {
                ""
            },
            status,
            priority
        )
    } else {
        "  j/k: select  Enter: details  n: new task  t: timer  r: refresh  q: back".to_string()
    };

    let footer_para = Paragraph::new(Line::from(Span::styled(
        footer,
        Style::default().fg(Color::DarkGray),
    )));
    f.render_widget(footer_para, chunks[3]);
}
