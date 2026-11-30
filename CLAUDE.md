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

## Commit style

Every commit message **must** follow the [Conventional Commits](https://www.conventionalcommits.org/) specification:

```
<type>(optional scope): <short description>

[optional body]
```

Allowed types: `feat`, `fix`, `docs`, `style`, `refactor`, `test`, `chore`, `perf`, `ci`.

Examples:
- `feat(tasks): add due date field to task creation form`
- `fix(api): return 403 when viewer tries to post a comment`
- `test(e2e): add viewer permission tests for board and task detail`
- `chore(deps): bump pg from 8.19.0 to 8.20.0`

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

## Security requirements

Every new API endpoint or form action **must** enforce authorization, not just authentication:

1. Call `requireAuth(locals)` to confirm the user is logged in.
2. Call `getProjectMember()` or `getWorkspaceMember()` to verify the user has access to the specific resource.
3. Call `canEditProject(role)`, `canAdminProject(role)`, or `canAdminWorkspace(role)` before any write operation. Never allow a VIEWER to mutate data.
4. Never perform an ownership check by hand — always use the helpers in `src/lib/server/permissions.ts`.

UI components that trigger write operations (forms, buttons, drag-and-drop) must also be gated by the user's role. Derive `canEdit` from `data.projectRole` and pass it down to child components so that controls invisible to VIEWERs cannot be invoked accidentally.

## Testing requirements

Every new feature or bug fix **must** include a Playwright e2e test in `e2e/`. The project uses Playwright only — there is no unit test framework.

- Test the happy path **and** at least one negative case (e.g. wrong role, unauthenticated, mismatched ownership).
- For permission-sensitive endpoints, test that a user without the required role receives a 403.
- Use `page.locator('input[name="..."]')` for form fills (more reliable than `getByLabel` across browser contexts).
- Use `browser.newContext({ baseURL: 'http://localhost:5173' })` when a test needs two simultaneous authenticated sessions.
- Use a direct `pg` DB query to retrieve server-generated tokens (invite tokens, reset tokens) that are not exposed in the UI.
- Run `pnpm test:e2e` before committing to confirm all tests pass.

## Key conventions

**Svelte 5 runes** — Use `$props()`, `$state()`, `$derived()`, `$effect()`. Use `{@render children()}` not `<slot />`. Always type props with an `interface Props {}` block.

**Import extensions** — Use `.js` extensions in server-side TS imports (e.g., `import { db } from './db.js'`). The `#lib` subpath import maps to `src/lib` (`#lib/*` in `package.json`).

**Server-only code** — Anything in `src/lib/server/` is automatically excluded from the client bundle. Never import server modules (db, auth, email) outside of `+page.server.ts`, `+layout.server.ts`, or `+server.ts` files.

**Constants** — Task statuses, priorities, roles, and their display labels/colors live in `src/lib/utils/constants.ts`. Use these instead of inline strings.

**Markdown** — Render user content with `renderMarkdown()` from `src/lib/utils/markdown.ts` (uses `marked` + `isomorphic-dompurify`).

## CI / Dependabot

`.github/workflows/ci.yml` runs on every push and PR to `main`:
- **typecheck** — `pnpm prisma generate` + `pnpm check`
- **e2e** — PostgreSQL service container + `pnpm test:e2e`
- **docker-build** — builds the root `Dockerfile` with GHA layer cache (no push)

`.github/dependabot.yml` runs weekly on Monday for `npm` (grouped by svelte/prisma/tailwind), `docker` (`/docker`), and `github-actions`.

## Environment

Copy `.env.example` to `.env`. Key vars:
- `DATABASE_URL` — PostgreSQL connection string
- `SESSION_SECRET` — At least 32 random chars
- `BASE_URL` — Used in email links (e.g., `http://localhost:5173`)
- `SMTP_HOST/PORT/USER/PASS/FROM` — Nodemailer config

For local dev, `docker compose -f docker-compose.yml up` starts PostgreSQL (port 5432) and Mailpit (SMTP on 1025, web UI on 8025). A production template is in `.env.prod.example`.
