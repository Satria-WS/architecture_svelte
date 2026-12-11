# AGENTS.md

## Agent Workflow In This Repo

- Explore with the `explore` subagent first: mapping folders, finding which file owns a config or a
  code path, and gathering facts across many files. Ask it for concrete paths, then verify the ones
  you rely on before editing.
- Do not delegate single-file reads or edits you can do directly; the subagent does not share this
  conversation's context, so restate paths, constraints, and the exact deliverable in the task.
- `build` for multi-file implementation, `advisor` for reviewing a plan or a diff.
- The local `explore` agent is pinned in `.pi/ext/subagents/agents/explore.md` to a small local
  Ollama model (`ollama/qwen3:4b-instruct-2507-q8_0`, thinking off). It maps structure acceptably but
  has produced wrong claims (e.g. "`src/routes/tasks/[id]/toggle` does not exist"). For decisions,
  confirm against the filesystem, or change the `model:` line in that file.
- Subagent instructions are context, not enforcement; nothing guarantees a future session obeys them.

## Project Overview

A single-user task manager: log in, then create / list / search / filter / update / toggle / delete
your own tasks. Server-rendered SvelteKit app deployed as a Node server via
`@sveltejs/adapter-node`. **It is not a library:** `package.json` has no `exports` site, and
`src/lib/index.ts` is an intentional placeholder ("App-only project - no library exports needed").

Stack: Svelte 5.57 (runes) · SvelteKit 3.2 · TypeScript 6.0 (strict) · Vite 8.3 · Tailwind CSS 4.3
(Vite plugin) · Drizzle ORM + `better-sqlite3` · Zod 4 · Vitest 5.1 · Playwright 1.65.

Main parts:

- `src/routes/` — pages, `load` functions, form actions, redirects, HTTP endpoints.
- `src/lib/features/tasks/` — task UI components, `types.ts`, and owner-scoped query/mutation wrappers.
- `src/lib/server/` — `env.ts`, `auth.ts`, `audit.ts`, `db/` (client, schema, validation, mutations, seed).
- `drizzle/` — checked-in migrations (`0000`–`0002`) plus `meta/` snapshots.
- `tests/tasks/` — two Vitest specs and one Playwright E2E file.
- `scripts/` — `backup-database.ts`, `reset-admin.ts` (operational CLIs).

Data flow: `+page.server.ts` → `src/lib/features/tasks/server/{queries,mutations}.ts` →
`src/lib/server/db/{index,mutations}.ts` → SQLite.

## Commands

```bash
npm install
cp .env.example .env          # set ADMIN_EMAIL and ADMIN_PASSWORD (min 12 chars)
npm run db:migrate            # drizzle-kit migrate
npm run db:seed               # tsx src/lib/server/db/seed.ts
npm run dev                   # Vite dev server; use the URL it prints
npm run build                 # vite build && svelte-kit sync  -> build/
npm run preview               # serves build/ on port 4173
npm run check                 # svelte-kit sync && svelte-check --tsconfig ./tsconfig.json
npm run check:watch
npm run lint                  # prettier --check . && eslint .
npm run format                # prettier --write .
npm run prepare               # svelte-kit sync (also runs on npm install)
```

Database and operations:

```bash
npm run db:generate           # drizzle-kit generate after editing db/schema.ts
npm run db:migrate            # apply migrations
npm run db:seed               # requires ADMIN_EMAIL + ADMIN_PASSWORD
npm run db:reset-admin        # reset admin password and delete that user's sessions
npm run db:backup             # verified online SQLite backup; optional dir argument
```

### Tests

```bash
npm run test                  # = npm run test:unit -- --run (all specs once)
npm run test:unit             # vitest watch mode
npm run test:e2e              # playwright test

# One unit file / one test name
npm run test:unit -- --run tests/tasks/task-schema.spec.ts
npm run test:unit -- --run -t "creates and retrieves tasks"

# One E2E file
npm run test:e2e -- tests/tasks/tasks.e2e.ts
```

- `vite.config.ts` sets only `test.expect.requireAssertions: true`, so any test without an assertion
  fails. No `environment` is configured, so Vitest runs in the default Node environment
  (`vitest-browser-svelte` / `@vitest/browser-playwright` are installed but unused).
- `playwright.config.ts` loads `.env` via `dotenv/config`, matches `**/*.e2e.{ts,js}`, and its
  `webServer` runs `db:migrate && db:seed && db:reset-admin && build && preview` on port 4173.
  E2E therefore rewrites `data/app.sqlite` — only point it at local/test data.

## Code Layout

| Path                                               | Contents                                                                                                          |
| -------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------- |
| `src/routes/+layout.svelte`, `+layout.server.ts`   | App shell; imports `layout.css` + `lib/components/shared/navbar.svelte`; passes `locals.user`                     |
| `src/routes/+page.svelte`, `+page.server.ts`       | `load` always `redirect(303, '/tasks')`; the `.svelte` landing markup is effectively unreachable                  |
| `src/routes/+error.svelte`                         | Error page using `$app/state`                                                                                     |
| `src/routes/login/+page.server.ts`                 | Login action with in-memory throttling; sets `session` cookie                                                     |
| `src/routes/logout/+page.server.ts`                | Default action: invalidate session, delete cookie, redirect `/login`                                              |
| `src/routes/tasks/+page.server.ts`                 | List load (search/status) + `create` / `toggle` / `delete` actions                                                |
| `src/routes/tasks/new/+page.server.ts`             | Default action creates a task, then redirects to `/tasks`                                                         |
| `src/routes/tasks/[id]/+page.server.ts`            | Detail load + `update` / `delete` actions (`error(404)` for bad ids)                                              |
| `src/routes/tasks/[id]/{toggle,delete}/`           | Standalone toggle/delete pages; the main UI does not link to them                                                 |
| `src/routes/health/+server.ts`, `ready/+server.ts` | `{status:'ok'}` and `{status:'ready'}` / `503 {status:'unavailable'}`; both `no-store`                            |
| `src/hooks.server.ts`                              | Session lookup, auth redirects, expired-session cleanup, security headers                                         |
| `src/lib/server/env.ts`                            | Zod-validated `process.env`; `DATABASE_URL` defaults to `data/app.sqlite`                                         |
| `src/lib/server/db/index.ts`                       | `better-sqlite3` client; `mkdirSync` on the DB dir, WAL, foreign keys; exports `db`/`dbInstance`/`sqliteInstance` |
| `src/lib/server/db/schema.ts`                      | Authoritative Drizzle tables: `users`, `sessions`, `audit_logs`, `tasks`                                          |
| `src/lib/server/db/validate.ts`                    | Authoritative Zod schemas: create / update / filter / form                                                        |
| `src/lib/server/db/mutations.ts`                   | Owner-scoped insert/update/delete/getById/toggle                                                                  |
| `src/lib/server/db/seed.ts`                        | Creates admin if missing, reassigns `ownerId IS NULL` tasks, inserts 3 samples once                               |
| `src/lib/features/tasks/server/queries.ts`         | `getTasks` (LIKE on `title                                                                                        |     | ' ' |     | description`), `getTaskById`, `getTaskStats` |
| `src/lib/features/tasks/server/mutations.ts`       | Thin wrappers that reshape input into `NewTask` before calling `lib/server/db/mutations`                          |
| `src/lib/features/tasks/components/`               | `task-card.svelte`, `empty-state.svelte` (used); `task-table.svelte` (unused)                                     |
| `src/lib/components/shared/navbar.svelte`          | Navbar used by `+layout.svelte`                                                                                   |
| `src/routes/layout.css`                            | Tailwind import plus global classes (`primary-button`, `form-card`, …)                                            |
| `src/app.html`, `src/app.d.ts`                     | HTML template (`lang="en"`) and `App.Locals.user` declaration                                                     |
| `scripts/`                                         | `backup-database.ts` (refuses `:memory:`, `integrity_check`, defaults to `backups/`), `reset-admin.ts`            |
| `drizzle/`                                         | Generated SQL migrations + snapshots; do not edit by hand                                                         |

## Conventions

- **Svelte 5 runes:** `$props()`, `$state()`, `$derived()`, `$effect()`; `use:enhance` for pending
  state while plain POST forms still work (`src/routes/tasks/[id]/+page.svelte`).
- **Naming:** lowercase kebab-case files/dirs (`task-card.svelte`); camelCase TS properties;
  Drizzle maps them to snake_case columns (`dueDate` → `due_date`). Exception: unused
  `src/lib/components/ui/{Button,Input}.svelte` are PascalCase.
- **Statuses:** exactly `todo`, `in_progress`, `done`; toggle cycles
  `todo → in_progress → done → todo`.
- **Validation:** parse `FormData` on the server and validate with the schemas in
  `src/lib/server/db/validate.ts` before mutating. Parse `[id]` as a positive integer and return
  `error(404, 'Tugas tidak ditemukan')` / `fail(404, …)` when the owned task is missing.
  `createTaskSchema` normalizes `dueDate` to `YYYY-MM-DD`; `updateTaskSchema` only regex-checks it.
- **Ownership:** never read `ownerId` from a form. Take it from `locals.user.id` and scope every
  query/mutation by both id and owner (`and(eq(tasks.id, id), eq(tasks.ownerId, ownerId))`).
- **Actions:** POST form actions returning `{ success, message, errors? }`; failures via
  `fail(400|401|404|429, …)`. Login uses `fail(429, …)` when throttled and `fail(401, …)` for bad
  credentials. Destructive actions are confirmed in the browser (`confirm(...)` in the detail page).
- **Server boundary:** `.svelte` files and browser code must not import `src/lib/server/**` or the
  database client. Keep route files to loads, `FormData` parsing, validation, redirects, responses.
- **Audit:** every mutation and login/logout calls `writeAuditLog({ userId, action, resource, resourceId? })`
  (`action`: create/update/delete/toggle/login/logout; `resource`: task/session).
- **Styling:** Tailwind v4 is imported once in `src/routes/layout.css`; components mostly use scoped
  `<style>` blocks plus the global classes defined there.
- **UI copy:** user-facing task/login text is Indonesian (e.g. `Tugas Saya`, `Buat tugas`,
  `Simpan perubahan`, `Terlalu banyak percobaan`). Some legacy route files still use English
  (`Invalid task ID`, `Task deleted successfully!`).
- **Formatting:** Prettier uses tabs, single quotes, no trailing commas, width 100, and the
  Svelte/Tailwind plugins (`tailwindStylesheet: './src/routes/layout.css'`). `npm run lint` runs
  Prettier's check first, then ESLint.
- **Linting:** ESLint is type-aware (`projectService: true`) and ignores `.gitignore` patterns. It
  turns off `no-undef` plus many `@typescript-eslint` rules (`no-unsafe-*`, `no-floating-promises`,
  `no-unused-vars`, `require-await`, …) and `svelte/no-navigation-without-resolve`,
  `svelte/require-each-key`.
- **TypeScript:** `strict: true`, `types: ["$app/types", "node"]`, extending `$app/tsconfig`;
  includes `src`, the config files, `drizzle`, `scripts`, and `tests`.

## Gotchas

- **Env:** `.env` is gitignored. `ADMIN_PASSWORD` must be ≥ 12 characters (`env.ts` also enforces
  this); seeding and `db:reset-admin` throw if `ADMIN_EMAIL`/`ADMIN_PASSWORD` are missing. `env.ts`
  reads `process.env` directly — `dotenv` is loaded explicitly by `seed.ts` and both scripts, while
  Vite loads `.env` for dev/build.
- **Migration target is hardcoded twice:** `drizzle.config.ts` points at `file:data/app.sqlite` and
  `db:generate`/`db:migrate` ignore `DATABASE_URL`. The runtime client _does_ honor `DATABASE_URL`
  (Docker sets `/app/data/app.sqlite`), so config and runtime can disagree.
- **Unit tests use manual DDL:** `tests/tasks/task-server-queries.spec.ts` sets
  `DATABASE_URL=:memory:` before dynamically importing the DB, then drops/recreates only `users`
  and `tasks` (no `sessions`/`audit_logs`). Update that SQL whenever the schema changes;
  migrations are never run in Vitest.
- **Login throttling is in-process:** a module-level `Map` keyed by `ip:email`; 5 failures lock the
  key for 15 minutes (429). It resets on restart and is not shared across instances.
- **Session cookie:** `path=/`, `httpOnly`, `sameSite: 'strict'`, `secure` only when the request URL
  is https, `maxAge` 7 days. Session IDs are stored SHA-256 hashed; passwords are
  `scrypt:<salt>:<hash>` verified with `timingSafeEqual`.
- **`hooks.server.ts` allowlist** is `/login`, `/health`, `/ready`, `/_app/*`, `/favicon*`. Only
  `/tasks*` and `/` are redirected to `/login?redirect=…` here, and `/` is immediately redirected to
  `/tasks` by `src/routes/+page.server.ts` anyway; every other private route relies on its own
  `if (!locals.user) throw redirect(303, '/login')`. Every request also calls
  `invalidateExpiredSessions()`.
- **Global headers:** CSP (`script-src 'self'`; `style-src 'self' 'unsafe-inline'`),
  `X-Frame-Options: DENY`, `nosniff`, referrer/permissions policy, `Cache-Control: no-store`, and HSTS
  only when `NODE_ENV === 'production'`.
- **Legacy/duplicate modules:** `src/lib/features/tasks/schema.ts` is only partly dead — `queries.ts`
  imports `STATUS_ORDER` from it, while the duplicate `tasks` table it also defines is unused.
  `src/lib/features/tasks/schemas.ts`, `server/schema.ts` (uses `z.string().datetime()`, incompatible
  with `YYYY-MM-DD`), `server/index.ts`, and `dto.ts` are unused. `types.ts` is used by
  `src/routes/tasks/+page.svelte`. Edit the authoritative `src/lib/server/db/*` and
  `src/lib/server/db/validate.ts` instead.
- **Unused UI:** `src/lib/features/tasks/components/task-table.svelte`,
  `src/lib/components/ui/Button.svelte`, and `ui/Input.svelte` have no importers.
  `navbar.svelte` is used.
- **Dead routes:** `src/routes/tasks/[id]/toggle/` and `[id]/delete/` are full pages with their own
  `load`/actions; the main UI uses the actions on `/tasks` and `/tasks/[id]` instead.
- **Empty dirs/stray files:** `src/features/tasks/{components,server}/` and `Design/` are empty;
  UI docs live in `UI/UX-Design.md`. `package.json (update section)` is a tracked note, not a
  manifest — use `package.json`. `reusable_project_plan_template (1).txt` is the old roadmap (all
  items `[x]`); `QWEN.md` does not exist.
- **No `svelte.config.js`:** the Node adapter is configured inline in `vite.config.ts`; do not assume
  a separate Svelte config file.
- **HTML `lang`:** `src/app.html` declares `lang="en"` although most copy is Indonesian — relevant
  if you touch accessibility.
- **SQLite deployment:** one app instance with a persistent writable volume. `Dockerfile` uses
  `node:24-bookworm-slim`, runs as non-root `app`, exposes 3000, sets `DATABASE_URL=/app/data/app.sqlite`,
  and healthchecks `/ready`. `docker-compose.yml` mounts `task-data:/app/data`. Multiple independent
  instances must not write to separate SQLite files.
- **CI:** `.github/workflows/ci.yml` runs on Node 24: `npm ci` → `check` → `lint` → `test` → `build`
  → `npm audit --omit=dev` → Chromium install → `test:e2e`, with `ADMIN_*`/`DATABASE_URL` set as job
  env. `codeql.yml` analyzes `javascript-typescript` on push/PR plus a weekly cron.
- **`.npmrc`** sets `engine-strict=true`, so an unsupported Node version fails `npm install`.
- **Verification order before finishing:** `npm run check` → `npm run lint` → relevant Vitest file →
  `npm run test:e2e` / `npm run build` when routes or DB behavior changed.
