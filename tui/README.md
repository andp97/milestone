# Milestone TUI

A terminal UI for the [Milestone](../README.md) project management app, built with [ratatui](https://github.com/ratatui-org/ratatui) and [crossterm](https://github.com/crossterm-rs/crossterm).

## Features

- **Login** — authenticate with your Milestone account
- **Workspace navigation** — browse workspaces and projects
- **Kanban board** — view tasks grouped by status
- **Task creation** — create new tasks with status and priority
- **Task details** — view task metadata, description, and comments
- **Task management** — advance task status, delete tasks
- **Time tracking** — start/stop timers on tasks
- **Comments** — add comments to tasks
- **Session persistence** — saved to `~/.config/milestone/config.toml`

## Prerequisites

- [Rust](https://www.rust-lang.org/tools/install) (stable)
- A running [Milestone](../README.md) server (default: `http://localhost:5173`)

## Build

```bash
cd tui
cargo build --release
```

## Run

```bash
cd tui
./target/release/milestone
```

## Configuration

The TUI reads configuration from `~/.config/milestone/config.toml`:

```toml
base_url = "http://localhost:5173"
# session_cookie is saved automatically after login
```

You can override the server URL with the `--url` flag (future) or by editing the config file.

## Keybindings

### Login Screen
| Key | Action |
|-----|--------|
| `Tab` | Toggle between email/password fields |
| `Enter` | Sign in |
| `Ctrl-C` | Quit |

### Workspace List
| Key | Action |
|-----|--------|
| `j` / `k` / `↑` / `↓` | Navigate |
| `Enter` | Select workspace |
| `R` | Refresh |
| `l` | Logout |
| `q` / `Ctrl-C` | Quit |

### Project List
| Key | Action |
|-----|--------|
| `j` / `k` / `↑` / `↓` | Navigate |
| `Enter` | Open project board |
| `R` | Refresh projects |
| `q` | Back to workspaces |

### Kanban Board
| Key | Action |
|-----|--------|
| `j` / `k` / `↑` / `↓` | Select task |
| `Enter` | View task details |
| `n` | New task |
| `s` | Advance task status |
| `d` | Delete selected task |
| `t` | Start/stop timer on selected task |
| `T` | View timer screen |
| `R` | Refresh |
| `q` | Back to projects |

### Create Task Mode
| Key | Action |
|-----|--------|
| `Tab` | Cycle through fields (title, status, priority) |
| `Backspace` | Previous value (title: delete char, status/priority: cycle backward) |
| `Enter` | Create task |
| `Esc` | Cancel |

### Task Detail
| Key | Action |
|-----|--------|
| `q` / `Esc` | Back to board |
| `c` | Add a comment |
| `t` | Start/stop timer on this task |

### Timer Screen
| Key | Action |
|-----|--------|
| `q` / `Esc` | Back to board |
| `s` | Stop timer |

## Architecture

The TUI communicates with the Milestone SvelteKit app via HTTP:

```
tui/
├── Cargo.toml          # Rust dependencies
├── README.md
└── src/
    ├── main.rs         # Entry point, event loop
    ├── app.rs          # App state, key handling, screen routing
    ├── api.rs          # HTTP client (reqwest) for Milestone API
    ├── config.rs       # Config file loading/saving
    └── ui/
        ├── mod.rs      # UI dispatcher
        ├── login.rs    # Login screen
        ├── workspaces.rs  # Workspace list
        ├── projects.rs    # Project list
        ├── board.rs       # Kanban board
        ├── task_detail.rs # Task detail view
        └── timer.rs       # Timer view
```

## API Endpoints Used

The TUI uses these endpoints from the Milestone app:

| Method | Endpoint | Purpose |
|--------|----------|---------|
| `POST` | `/login` | Authenticate (form-encoded) |
| `GET` | `/api/workspaces` | List user's workspaces + projects |
| `GET` | `/api/projects?workspaceSlug=X` | List projects in a workspace |
| `GET` | `/api/projects/:slug/tasks?workspaceSlug=X` | List tasks in a project |
| `POST` | `/api/tasks` | Create a task |
| `PATCH` | `/api/tasks/:id` | Update task status/priority |
| `DELETE` | `/api/tasks/:id` | Delete a task |
| `GET` | `/api/time` | Get active timer |
| `POST` | `/api/time/start` | Start timer |
| `POST` | `/api/time/stop` | Stop timer |
| `POST` | `/api/comments` | Add a comment |
