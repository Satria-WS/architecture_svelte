# Copilot Instructions

## Project Summary

This is a Svelte 5 / SvelteKit 3 task-management application backed by SQLite and Drizzle ORM. It is an application now, not a publishable library template: routes live under `src/routes`, feature code lives under `src/lib/features/tasks`, and the database is server-only under `src/lib/server`.

The UI and roadmap text are partly localized in Indonesian. Preserve that localization when editing task screens or user-facing action messages.

## Commands

- Install dependencies: `npm install`
- Start development server: `npm run dev`
- Production build: `npm run build`
- Preview a build: `npm run preview`
- Type-check: `npm run check`
- Watch type-check: `npm run check:watch`
- Format: `npm run format`
- Lint and formatting check: `npm run lint`
- Run unit tests once: `npm run test`
- Run unit tests in watch mode: `npm run test:unit`
- Run one Vitest file: `npm run test:unit -- --run tests/tasks/task-schema.spec.ts`
- Generate a Drizzle migration: `npm run db:generate`
- Apply Drizzle migrations: `npm run db:migrate`
- Seed the database: `npm run db:seed`

There is currently no `test:e2e` npm script. The Playwright configuration matches `**/*.e2e.{ts,js}` and starts `npm run build && npm run preview` on port 4173. Run a specific E2E file with `npx playwright test src/routes/demo/playwright/page.svelte.e2e.ts` if that file exists and is runnable.

## Architecture and Data Flow

- `src/routes/+layout.svelte` provides the shared layout and navbar.
- `/tasks` route modules handle task list loading, filtering, creation, update, delete, and toggle actions.
- `src/routes/tasks/**/+page.server.ts` is the FormData/action boundary. Dynamic IDs must be parsed and validated as positive integers on the server.
- `src/lib/features/tasks/` contains task DTOs, Zod schemas, feature components, and server query/mutation wrappers.
- `src/lib/server/db/index.ts` owns the Better SQLite connection and enables WAL plus foreign-key checks.
- `src/lib/server/db/schema.ts` defines the Drizzle `task` table and inferred database types.
- `src/lib/server/db/mutations.ts` contains direct insert/update/delete operations.
- `data/app.sqlite` is the local SQLite database. `drizzle/` contains migrations.
- The app uses Node adapter configuration through Vite/SvelteKit rather than a standalone library package entry point. `src/lib/index.ts` is intentionally not the application API.

Keep routes thin. Put validation in Zod schemas, database reads in feature/server query modules, database writes in server mutation modules, and reusable UI in feature components. Do not import `src/lib/server/**` from `.svelte` or browser-only code.

## Key Conventions

- Use Svelte 5 runes (`$state`, `$derived`, `$effect`, `$props`) for new component state and props.
- Use strict TypeScript. Keep values crossing route/server boundaries serializable.
- Use kebab-case for files/directories, PascalCase for Svelte components and exported data types, and camelCase for variables/functions/properties.
- Database field names are camelCase in TypeScript and snake_case in SQLite where explicitly mapped, such as `dueDate` -> `due_date`.
- Task statuses are exactly `todo`, `in_progress`, and `done`.
- Validate server `FormData` with Zod before mutation. Return `fail(400, ...)`-style field errors using the input names.
- Action responses follow this shape:
  `TaskActionResult = { success: boolean; message: string; errors?: Record<string, string[]> }`
- Use POST actions for create, update, and delete operations. Confirm destructive actions in the UI.
- Never expose `DATABASE_URL` or server secrets to browser code.
- Imports should follow: routes may use features/lib; features may use lib; features must not import routes or other features.
- Use `#lib` aliases for shared imports when the alias is appropriate.
- Prefer the established Task feature modules under `src/lib/features/tasks`; do not add server logic to `+page.svelte` or reusable components.
- Use Prettier and ESLint configuration as-is. Prettier is configured with tabs, single quotes, no trailing commas, and a 100-character print width.

## Repository Guidance

- Follow `QWEN.md` and `AGENTS.md` for repository-specific AI workflow and naming/security rules.
- `reusable_project_plan_template (1).txt` is the implementation roadmap. Preserve roadmap checkbox text and status; do not mark an item complete until implementation and relevant verification are finished.
- The README is useful for setup, but package scripts and the current tree are authoritative. In particular, the repository is already in application mode and has a Node adapter dependency.
- The test suite includes schema/query tests under `tests/tasks`. Before changing database modules or route actions, run the smallest relevant Vitest file, then `npm run check`.
