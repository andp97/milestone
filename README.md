<p align="center">
  <img src="./static/og.png" alt="MileStone — Hit every milestone." width="640" />
</p>

<h1 align="center">MileStone 🥌</h1>

<p align="center"><em>Hit every milestone.</em></p>

<p align="center">
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-blue.svg" alt="License: MIT" /></a>
  <img src="https://img.shields.io/badge/SvelteKit-Svelte%205-ff3e00.svg" alt="SvelteKit + Svelte 5" />
  <img src="https://img.shields.io/badge/PostgreSQL-Prisma-4169e1.svg" alt="PostgreSQL + Prisma" />
  <img src="https://img.shields.io/badge/Tailwind%20CSS-v4-38bdf8.svg" alt="Tailwind CSS v4" />
</p>

A self-hosted project management tool. Track tasks, milestones, and time across projects — with a public shareable board and real-time updates.

## Features

- **Kanban & list views** — drag-and-drop task ordering with fractional indexing
- **Milestones** — group tasks with progress tracking and target dates
- **Time tracking** — start/stop timer, manual entries, time-in-status reporting
- **Comments** — threaded markdown comments with emoji reactions
- **Public boards** — shareable read-only project view, no login required
- **Invitations** — email-based project invites for new and existing users
- **Real-time** — SSE-powered live updates across browser tabs
- **Keyboard shortcuts** — `T` new task, `N` new project, `Cmd+K` command palette

## Tech stack

- **SvelteKit** + Svelte 5 (runes) + TypeScript
- **PostgreSQL** + Prisma ORM
- **Tailwind CSS v4**
- **Docker** (multi-stage build, `adapter-node`)

---

## Local development

### Prerequisites

- Node.js 22+
- pnpm (`npm i -g pnpm`)
- Docker + Docker Compose

### 1. Start backing services

```bash
docker compose -f docker/docker-compose.yml up db mailpit -d
```

This starts PostgreSQL on port 5432 and [Mailpit](https://mailpit.axllent.org/) (SMTP on 1025, web UI on 8025).

### 2. Configure environment

```bash
cp .env.example .env
```

The defaults in `.env.example` match the Docker services above — no edits needed for local dev.

### 3. Install and migrate

```bash
pnpm install
pnpm db:migrate   # runs prisma migrate dev
pnpm db:seed      # optional: seed demo data
```

### 4. Run the dev server

```bash
pnpm dev
```

App is at `http://localhost:5173`. Outgoing emails are caught by Mailpit at `http://localhost:8025`.

---

## Running with Docker Compose (all-in-one)

```bash
docker compose -f docker/docker-compose.yml up --build
```

App runs at `http://localhost:3000`. Migrations are applied automatically on container start.

---

## Production deployment

Copy `.env.prod.example` to `.env.prod` and fill in your values, then:

```bash
docker compose -f docker/docker-compose.prod.yml up -d
```

Key environment variables:

| Variable | Description |
|---|---|
| `DATABASE_URL` | PostgreSQL connection string |
| `SESSION_SECRET` | Random string, at least 32 characters |
| `BASE_URL` | Public URL of your instance (used in email links) |
| `SMTP_HOST/PORT/USER/PASS/FROM` | Outbound email config |

---

## Commands

```bash
pnpm dev              # Dev server
pnpm build            # Production build
pnpm check            # Svelte type check
pnpm db:migrate       # Create and apply a Prisma migration
pnpm db:generate      # Regenerate Prisma client after schema changes
pnpm db:seed          # Seed database
pnpm test:e2e         # Run Playwright e2e tests
```

---

## CI

GitHub Actions runs on every push and PR to `main`:

- **typecheck** — `svelte-check`
- **e2e** — Playwright against a Postgres service container
- **docker-build** — validates the Dockerfile builds cleanly

Dependabot keeps npm packages, Docker base images, and Action versions up to date (weekly, Monday).

---

## License

[MIT](LICENSE) © 2026 Andrea Pavone
