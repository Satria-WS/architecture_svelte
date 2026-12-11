# Copilot Instructions

## Project Summary

This is a Svelte 5 / SvelteKit 3 task-management application backed by SQLite and Drizzle ORM. It is an application now, not a publishable library template: routes live under `src/routes`, feature code lives under `src/lib/features/tasks`, and the database is server-only under `src/lib/server`.

The UI and roadmap text are partly localized in Indonesian. Preserve that localization when editing task screens or user-facing action messages.

## Subagent Usage

- Use an appropriate subagent for every user request before acting, including small tasks; do not
  wait for the user to ask. Keep each delegated objective bounded and use the smallest suitable
  subagent.

## Commands

- Install dependencies: `npm install`
- Start development server: `npm run dev`
- Production build: `npm run build`
- Preview a build: `npm run preview`
- Type-check: `npm run check`
- Watch type-check: `npm run check:watch`
- Format: `npm run format`
- Lint and formatting check: `npm run lint`
- Run all unit tests once: `npm run test`
- Run unit tests in watch mode: `npm run test:unit`
- Run one Vitest file: `npm run test:unit -- --run tests/tasks/task-schema.spec.ts`
- Run the Playwright suite: `npm run test:e2e`
- Run one Playwright file: `npm run test:e2e -- tests/tasks/tasks.e2e.ts`
- Generate a Drizzle migration: `npm run db:generate`
- Apply Drizzle migrations: `npm run db:migrate`
- Seed the database: `npm run db:seed`
- Reset the admin account: `npm run db:reset-admin`
- Back up the SQLite database: `npm run db:backup`

`npm run test` is the unit-test command: it runs `npm run test:unit -- --run`. Seeding and admin
reset require `ADMIN_EMAIL` and `ADMIN_PASSWORD` in the environment. A checked-in Playwright
configuration does not currently define a web server or `baseURL`; ensure the app is reachable
before running `npm run test:e2e`.

## Architecture and Data Flow

- `src/routes/+layout.svelte` provides the shared layout and navbar.
- `/tasks` route modules handle list loading and filtering; `/tasks/new` handles creation; `/tasks/[id]` handles detail/update/delete; dedicated toggle and delete route modules provide their actions.
- `src/routes/tasks/**/+page.server.ts` is the FormData/action boundary. Parse dynamic IDs as positive integers and handle the not-found case on the server.
- `src/hooks.server.ts` resolves sessions, applies auth redirects and security headers, and cleans up expired sessions.
- `src/lib/features/tasks/` contains task DTOs, Zod-adjacent feature types/schemas, reusable task components, and server query/mutation wrappers.
- `src/lib/server/db/validate.ts` contains the server-validation schemas used by route actions. Keep it distinct from UI-only DTOs.
- `src/lib/server/db/index.ts` owns the Better SQLite connection and enables WAL plus foreign-key checks.
- `src/lib/server/db/schema.ts` defines the Drizzle users, sessions, audit logs, and tasks tables and their inferred types.
- `src/lib/server/db/mutations.ts` contains direct task insert/update/delete/status operations; `src/lib/features/tasks/server/mutations.ts` adapts feature inputs to those operations.
- `data/app.sqlite` is the local SQLite database. `drizzle/` contains migrations.
- The app uses Node adapter configuration through Vite/SvelteKit rather than a standalone library package entry point. `src/lib/index.ts` is intentionally not the application API.
- `.mcp.json` configures a headless Playwright MCP server with an isolated browser profile.

Keep routes thin. Put validation in Zod schemas, database reads in feature/server query modules, database writes in server mutation modules, and reusable UI in feature components. Do not import `src/lib/server/**` from `.svelte` or browser-only code.

## Key Conventions

- Use Svelte 5 runes (`$state`, `$derived`, `$effect`, `$props`) for new component state and props.
- Use strict TypeScript. Keep values crossing route/server boundaries serializable.
- Use kebab-case for files/directories, PascalCase for Svelte components and exported data types, and camelCase for variables/functions/properties.
- Database field names are camelCase in TypeScript and snake_case in SQLite where explicitly mapped, such as `dueDate` -> `due_date`.
- Task statuses are exactly `todo`, `in_progress`, and `done`.
- Derive task ownership from `locals.user.id`, never from form input, and scope every task read and mutation by both task ID and owner ID.
- Validate server `FormData` with Zod before mutation. Return `fail(400, ...)`-style field errors using the input names.
- Action responses follow this shape:
  `TaskActionResult = { success: boolean; message: string; errors?: Record<string, string[]> }`
- Use POST actions for create, update, and delete operations. Confirm destructive actions in the UI.
- Write an audit log for task mutations and login/logout actions through the existing audit module.
- Never expose `DATABASE_URL` or server secrets to browser code.
- Imports should follow: routes may use features/lib; features may use lib; features must not import routes or other features.
- Use `#lib` aliases for shared imports when the alias is appropriate.
- Prefer the established Task feature modules under `src/lib/features/tasks`; do not add server logic to `+page.svelte` or reusable components.
- Use Prettier and ESLint configuration as-is. Prettier is configured with tabs, single quotes, no trailing commas, and a 100-character print width.

## Repository Guidance

- Follow `AGENTS.md` for repository-specific AI workflow and naming/security rules.
- `reusable_project_plan_template (1).txt` is the implementation roadmap. Preserve roadmap checkbox text and status; do not mark an item complete until implementation and relevant verification are finished.
- The README is useful for setup, but package scripts and the current tree are authoritative. In particular, the repository is already in application mode and has a Node adapter dependency.
- The test suite includes schema/query tests under `tests/tasks`. Before changing database modules or route actions, run the smallest relevant Vitest file, then `npm run check`.
- Unit query tests use `DATABASE_URL=:memory:` and create their tables manually rather than applying migrations; update their test DDL when changing the database schema.
