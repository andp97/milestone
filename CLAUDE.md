# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
pnpm dev              # Start dev server
pnpm build            # Production build
pnpm check            # Svelte type checking
pnpm check:watch      # Type checking in watch mode
pnpm db:migrate       # Run Prisma migrations (dev)
pnpm db:generate      # Regenerate Prisma client after schema changes
pnpm db:push          # Push schema without migration (prototyping only)
pnpm db:seed          # Seed database
pnpm test:e2e         # Run Playwright e2e tests
pnpm test:e2e:ui      # Run Playwright tests with UI
```

Always use **pnpm**, not npm.

After editing `prisma/schema.prisma`, run `pnpm exec prisma migrate dev --name <description>` to create and apply a migration.

## Architecture

### Route groups
- `(auth)/` — Unauthenticated pages: login, register, forgot-password, reset-password/[token], invite/[token]
- `(app)/[workspace]/` — All authenticated app pages, workspace resolved by slug
- `api/` — JSON/SSE endpoints for client-side mutations (tasks, comments, time, SSE)
- `public/[publicSlug]/` — Read-only public project board, no auth

### Auth flow
`hooks.server.ts` reads the `session_id` cookie, calls `validateSession()`, and sets `locals.user` + `locals.sessionId` on every request. Protected routes call `requireAuth(locals)` (throws 401) or redirect in `load()`.

Sessions are stored in the DB (`Session` model), 30-day expiry, httpOnly cookie. Password reset tokens (`PasswordResetToken`) expire in 1 hour and are deleted on use.

### Data loading vs. mutations
- **Loads** — `+page.server.ts` / `+layout.server.ts` export `load()`, which receives `locals.user` from hooks. The workspace layout (`[workspace]/+layout.server.ts`) loads `workspace`, `workspaces`, and `projects` which are inherited by all child layouts/pages via `await parent()`.
- **Form mutations** — Use SvelteKit form actions (`Actions`) for create/update/delete operations triggered from `<form method="POST">`. Use `enhance` for progressive enhancement.
- **API mutations** — Use `+server.ts` routes under `api/` for client-side fetch calls (drag-and-drop reordering, timer start/stop, reactions). These return JSON.

### Real-time
In-memory pub/sub in `src/lib/server/sse.ts`. `publish(projectId, event, data)` broadcasts to all subscribers. The SSE endpoint at `api/sse/[projectId]/+server.ts` streams events with 30s keepalive pings. One subscriber per browser tab.

### Permissions
`src/lib/server/permissions.ts` exports:
- `requireAuth(locals)` — Returns user or throws 401
- `getWorkspaceMember(userId, workspaceSlug)` — Returns `{ workspace, role }` or throws 403
- `getProjectMember(userId, workspaceSlug, projectSlug)` — Returns `{ project, role }` or throws 403
- `canEditProject(role)`, `canAdminProject(role)`, `canAdminWorkspace(role)` — Role checks

Workspace OWNER/ADMIN have implicit ADMIN access to all projects in that workspace.

### Task ordering
Tasks have a `position Float` field. Fractional indexing: new position = `(prevPosition + nextPosition) / 2`. Periodically renormalize if precision degrades. Used for kanban drag-and-drop via `svelte-dnd-action`.

## Key conventions

**Svelte 5 runes** — Use `$props()`, `$state()`, `$derived()`, `$effect()`. Use `{@render children()}` not `<slot />`. Always type props with an `interface Props {}` block.

**Import extensions** — Use `.js` extensions in server-side TS imports (e.g., `import { db } from './db.js'`). SvelteKit path alias `$lib` maps to `src/lib`.

**Server-only code** — Anything in `src/lib/server/` is automatically excluded from the client bundle. Never import server modules (db, auth, email) outside of `+page.server.ts`, `+layout.server.ts`, or `+server.ts` files.

**Constants** — Task statuses, priorities, roles, and their display labels/colors live in `src/lib/utils/constants.ts`. Use these instead of inline strings.

**Markdown** — Render user content with `renderMarkdown()` from `src/lib/utils/markdown.ts` (uses `marked` + `isomorphic-dompurify`).

## CI / Dependabot

`.github/workflows/ci.yml` runs on every push and PR to `main`:
- **typecheck** — `pnpm prisma generate` + `pnpm check`
- **e2e** — PostgreSQL service container + `pnpm test:e2e`
- **docker-build** — builds `docker/Dockerfile` with GHA layer cache (no push)

`.github/dependabot.yml` runs weekly on Monday for `npm` (grouped by svelte/prisma/tailwind), `docker` (`/docker`), and `github-actions`.

## Environment

Copy `.env.example` to `.env`. Key vars:
- `DATABASE_URL` — PostgreSQL connection string
- `SESSION_SECRET` — At least 32 random chars
- `BASE_URL` — Used in email links (e.g., `http://localhost:5173`)
- `SMTP_HOST/PORT/USER/PASS/FROM` — Nodemailer config

For local dev, `docker compose -f docker/docker-compose.yml up` starts PostgreSQL (port 5432) and Mailpit (SMTP on 1025, web UI on 8025). A production template is in `.env.prod.example`.
