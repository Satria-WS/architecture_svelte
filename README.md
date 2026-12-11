# Task Manager - SvelteKit CRUD Application

A SQLite-backed task management application built with Svelte 5 and SvelteKit.

## Features

- **CRUD Operations**: Create, Read, Update, Delete tasks
- **Status Tracking**: Todo → In Progress → Done workflow
- **Filtering & Search**: Find tasks by title, description, or status
- **Due Dates**: Set deadlines for tasks
- **Responsive UI**: Works on desktop and mobile

## Getting Started

### Installation

```bash
npm install
```

### Development Server

```bash
npm run dev
```

The app will be available at `http://localhost:5173`.

### Build for Production

```bash
npm run build
npm run preview
```

## Database

This application uses SQLite with Drizzle ORM. The database file is located at `data/app.sqlite`.

### Database Operations

- **Generate migrations**: `npm run db:generate`
- **Run migrations**: `npm run db:migrate`
- **Seed development data**: `npm run db:seed`

### SQLite setup

The default database path is `data/app.sqlite`. Set `DATABASE_URL` in `.env` to use another local SQLite file.

```bash
npm run db:migrate
npm run db:seed
npm run dev
```

Do not commit real user data from `data/app.sqlite`. Back up the database while the application is stopped:

```powershell
Copy-Item data/app.sqlite data/app.sqlite.backup
```

Restore a backup with:

```powershell
Copy-Item data/app.sqlite.backup data/app.sqlite -Force
```

## Authentication and production security

- Set `ADMIN_EMAIL` and a strong `ADMIN_PASSWORD` of at least 12 characters.
- Run `npm run db:migrate`, then `npm run db:seed` before the first production start.
- Production must receive `DATABASE_URL` and run behind HTTPS.
- Session cookies use `HttpOnly`, `Secure` under HTTPS, and `SameSite=Strict`.
- Security headers, owner-scoped mutations, audit logs, and login rate limiting are enabled.
- Put SQLite on an encrypted persistent volume; the application cannot provide disk encryption itself.
- Keep regular encrypted backups and test restores.
- Run migrations and deployments from a single instance for SQLite write consistency.

## Project Structure

```
myapp/
├── data/              # SQLite database file
├── drizzle/           # Drizzle migrations
├── src/
│   ├── lib/
│   │   ├── features/  # Task-specific logic and components
│   │   │   └── tasks/
│   │   │       ├── components/     # Reusable UI components
│   │   │       └── server/         # Query and mutation functions
│   │   ├── server/      # Database client and schema
│   │   │   ├── db/
│   │   │   │   ├── index.ts    # Database connection
│   │   │   │   ├── schema.ts   # Table definitions
│   │   │   │   ├── queries.ts  # SELECT operations
│   │   │   │   ├── mutations.ts # INSERT/UPDATE/DELETE operations
│   │   │   │   ├── types.ts    # DTO and filter types
│   │   │   │   └── validate.ts # Zod validation schemas
│   │   └── components/ui/     # Reusable UI components (Button, Input)
│   ├── routes/
│   │   ├── +page.svelte       # Home page (redirects to /tasks)
│   │   ├── tasks/
│   │   │   ├── +page.server.ts      # Task list with search/filter
│   │   │   ├── +page.svelte         # Tasks listing UI
│   │   │   ├── new/
│   │   │   │   └── +page.server.ts  # Create task form handler
│   │   │   └── [id]/
│   │   │       └── +page.server.ts  # Task detail, edit, delete
│   └── app.d.ts
├── package.json
├── vite.config.ts
├── tsconfig.json
```

## Development Workflow

1. **Start dev server**: `npm run dev`
2. **Create a task**: Go to `/tasks/new` and fill out the form
3. **View tasks**: Browse `/tasks` with optional filters
4. **Edit/Delete**: Click action buttons on any task card

## Available Scripts

```bash
npm run dev                    # Start development server
npm run build                  # Build for production
npm run preview                # Preview production build
npm run check                  # Type check with svelte-check
npm run lint                   # Lint with prettier and eslint
npm run format                 # Format code with prettier
npm run test                   # Run unit tests
npm run test:e2e               # Run Playwright tests
```

## Database Commands

```bash
npm run db:generate            # Generate new migrations
npm run db:migrate             # Apply migrations to database
npm run db:studio              # Open Drizzle Studio (local dev)
```

## License

MIT
