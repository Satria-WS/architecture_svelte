# myapp - SvelteKit Library Project

## Project Overview

**Type:** Svelte 5 + SvelteKit Library Project  
**Framework:** SvelteKit v3.2+ with Svelte 5 runes compiler  
**Purpose:** A publishable Svelte library with built-in showcase/demo app using SvelteKit routing

This project is configured as a **library package** (per `README.md` instructions) that:

- Exports reusable components from `src/lib/`
- Uses SvelteKit for the preview/showcase app in `src/routes/`
- Can be built, published to npm, and deployed to various hosting platforms

## Technology Stack

### Core Dependencies

- **Svelte:** ^5.57.3 (with runes mode enforced)
- **SvelteKit:** ^3.2.0 with adapter-auto
- **TypeScript:** ^6.0.3
- **Vite:** ^8.3.8 as build tool

### Development Tools

- **Prettier:** ^3.10.1 with Svelte and Tailwind CSS plugins
- **ESLint:** ^10.15.0 with Svelte parser, TypeScript ESLint
- **Tailwind CSS:** ^4.3.5 (vite plugin)
- **Vitest:** ^5.1.0 for unit testing
- **Playwright:** ^1.65.1 for end-to-end testing

## Project Structure

```
myapp/
├── src/
│   ├── lib/                 # Library components and utilities
│   │   ├── index.ts         # Library entry point (exports)
│   │   ├── greet.ts         # Example utility functions
│   │   └── vitest-examples/ # Example test files for library usage
│   │                       │   ├── Welcome.svelte
│   │                       │   └── Welcome.svelte.spec.ts
│   │                       └── greet.spec.ts (test for greet function)
│   ├── routes/              # SvelteKit app pages
│   │   ├── +layout.svelte   # Root layout (renders children + DemoLinks)
│   │   ├── +page.svelte     # Home page
│   │   ├── demo/            # Add-on demos
│   │   │   ├── DemoLinks.svelte   # Demo links component
│   │   │   └── playwright/        # E2E test pages
│   │   │       ├── +page.svelte
│   │   │       └── page.svelte.e2e.ts
│   │   └── layout.css      # Tailwind CSS stylesheet
│   ├── app.html            # HTML template
│   └── app.d.ts            # SvelteKit declarations
├── static/                 # Static assets
├── package.json            # Package config and scripts
├── vite.config.ts          # Vite/SvelteKit/Vitest config
├── tsconfig.json           # TypeScript config (extends $app/tsconfig)
├── playwright.config.ts    # Playwright E2E test config
├── prettier.config.js      # Prettier settings
├── eslint.config.js        # ESLint config
└── Design/                 # Design files (currently empty)
```

## Building and Running

### Development Server

```bash
npm run dev
# or with auto-open browser:
npm run dev -- --open
```

### Build for Production

```bash
npm run build
# Builds library and production app
npm run prepack  # Syncs SvelteKit, packages library

# Preview production build locally
npm run preview
```

### Type Checking

```bash
npm run check        # Run svelte-check with TypeScript
npm run check:watch  # Watch mode for type checking
```

### Linting and Formatting

```bash
npm run lint         # Check with prettier and eslint
npm run format       # Fix formatting with prettier
```

### Testing

```bash
npm run test:unit    # Run Vitest unit tests (with Playwright browser)
npm run test:e2e     # Run Playwright E2E tests
npm run test         # Run all tests (unit + e2e)
```

## Library Exports

The library exports are configured in `package.json`:

```json
"exports": {
  ".": {
    "types": "./dist/index.d.ts",
    "svelte": "./dist/index.js"
  }
},
"imports": {
  "#lib": "./src/lib/index.js",
  "#lib/*": "./src/lib/*"
}
```

## Publishing Workflow

1. **Build the library:**

   ```bash
   npm run build
   npm pack  # Creates myapp-<version>.tgz
   ```

2. **Publish to npm:**
   - Add package name and license to `package.json`
   - Create LICENSE file (e.g., MIT)

   ```bash
   npm publish
   ```

3. **Preview build before publishing:**
   ```bash
   npm run preview
   ```

## SvelteKit Adapter Notes

The current config uses `@sveltejs/adapter-auto` which:

- Supports Node.js environments automatically
- For other targets (Cloudflare, Netlify, etc.), install and configure an appropriate adapter per [SvelteKit docs](https://svelte.dev/docs/kit/adapters)

## Development Tools Usage

### Prettier Configuration

```javascript
useTabs: true;
singleQuote: true;
trailingComma: 'none';
printWidth: 100;
plugins: ['prettier-plugin-svelte', 'prettier-plugin-tailwindcss'];
tailwindStylesheet: './src/routes/layout.css';
```

### ESLint Configuration

- Uses `eslint-plugin-svelte` for Svelte linting
- TypeScript ESLint with project service
- Disables `no-undef` (common false positives in TS)
- Includes `.gitignore` patterns

## ESLint Rules Override

Current custom rules file is empty:

```javascript
rules: {
}
```

You can add overrides here for specific linting behavior.

## Tailwind CSS Setup

- Uses Tailwind v4 with Vite plugin
- Stylesheet imported via `@import 'tailwindcss';` in `layout.css`
- Configured as part of SvelteKit plugin stack

## Test Configuration

### Vitest with Playwright Browser

- Tests run in Playwright Chromium browser
- Client tests: `src/**/*.svelte.{test,spec}.{js,ts}`
- Server tests: `src/**/*.{test,spec}.{js,ts}` (Node environment)

### Playwright E2E

- WebServer runs production build at port 4173
- Test files in `src/routes/demo/playwright/*.e2e.ts`

## Addons and Features

The README notes this project was created with these addons:

- **prettier:** Code formatting
- **eslint:** Linting
- **vitest:** Unit testing framework
- **playwright:** E2E testing
- **tailwindcss:** Utility-first CSS
- **ai-tools:** IDE and agent support (Qwen Code integration)

## Svelte MCP Tools for Agents

The Qwen MCP server provides documentation for Svelte 5 and SvelteKit features. Available tools include:

- `list-sections` — Discover documentation sections
- `get-documentation` — Retrieve docs content
- `svelte-autofixer` — Analyze Svelte code (USE BEFORE FINALIZING CODE)
- `playground-link` — Generate playground links (only after user confirmation)

## Important Notes for Agents

1. **svelte-autofixer tool:** Always use this tool when writing Svelte code before sending final code to user. Keep calling it until no issues are returned.

2. **Library vs App boundaries:**
   - `src/lib/` = Library exports (keep reusable, library-focused)
   - `src/routes/` = Showcase app (can be preview/demo pages)
   - Don't mix concerns between them

3. **TypeScript Strict Mode:** The project has `"strict": true` in tsconfig.json — ensure all code is properly typed.

4. **Runes Mode:** Svelte 5 runes are enforced (`${}...$state`, `$props`, etc.) except for node_modules. See `vite.config.ts` compiler options.

5. **Export pattern:** Library components exported from `src/lib/index.ts` using re-exports or named exports that get bundled to `dist/`.

6. **Build pipeline order:**
   - `dev`: vite dev server
   - `build`: vite build + svelte-kit sync + svelte-package
   - `check`: type check with svelte-check
   - `lint/format`: prettier and eslint
   - `test`: vitest unit tests + playwright e2e

7. **Tailwind v4:** Uses the new Tailwind v4 syntax with CSS-first approach (`@import 'tailwindcss'`) instead of config file.

## Mandatory Session Workflow

This section is the operational instruction for every coding task in this
repository. Follow it throughout the entire chat/session.

### Source of Truth

Read these files before starting implementation:

1. `reusable_project_plan_template (1).txt`
   - The project implementation plan and step-by-step roadmap.
   - This file has the highest priority for completed work and checklist status.
2. `QWEN.md`
   - Repository conventions and agent instructions.
3. `AGENTS.md`
   - General project configuration and package instructions.

If instructions conflict, stop and use the implementation plan only when the
conflict is not a project architecture or security question. Otherwise, ask the
user before changing code.

### Session Start

At the beginning of every new chat/session:

1. Read `reusable_project_plan_template (1).txt`.
2. Find the roadmap section.
3. Find the first checklist item with `[ ]`.
4. Start from that item unless the user explicitly assigns a different step.
5. Before editing, state the selected step in the response.

Do not infer that all remaining steps must be done in one response. Complete
one scoped step or one small, coherent group of tightly dependent steps.

### Remembering Rules Across One Session

Treat the project plan and this QWEN.md file as persistent session instructions:

- Re-read both files after a context summary or conversation compaction.
- Re-read the roadmap before choosing the next step.
- Preserve checklist text exactly.
- Preserve all completed steps.
- Do not rewrite or renumber the roadmap.
- Do not change `[x]` back to `[ ]`.
- Do not mark a step complete because code was written only.
- Continue until the user changes the scope or the remaining work is blocked.

### Step Status Rules

- `[ ]` means not completed.
- `[x]` means implemented and verified.
- Change `[ ]` to `[x]` only after:
  - implementation is complete;
  - relevant tests or validation pass;
  - no known blocker remains for that step.
- If implementation exists but verification failed, keep `[ ]`.
- If a step is blocked, keep `[ ]` and add a short explanation under or beside
  the step.
- Do not mark parent phase headers as complete.
- Mark only individual checklist items.

### Required Completion Loop

For every roadmap step:

1. Identify the exact checklist text.
2. Inspect the current repository state.
3. Implement only what is needed for that step.
4. Run the smallest relevant verification:
   - `npm run check`
   - `npm run lint`
   - `npm run test:unit -- --run`
   - `npm run test:e2e`
   - `npm run build`
5. Update the plan file:
   - replace only `[ ]` with `[x]` for that completed step;
   - keep the rest of the line unchanged.
6. Report:
   - completed step;
   - verification result;
   - next first incomplete step.

### Response Reminder

Before starting work in every response, internally check:

1. Am I following the project plan?
2. Which step is currently in scope?
3. Is that step a `[ ]` step?
4. Did I verify it before changing `[ ]` to `[x]`?
5. Did I preserve all unrelated roadmap lines?

### Context Recovery Prompt

If context becomes long or the conversation is resumed, run this recovery
instruction first:

```text
Read reusable_project_plan_template (1).txt and QWEN.md again.
Restore the roadmap as the session source of truth.
Find the first checklist item marked [ ].
Continue only from that step unless the user assigns a different scope.
Do not forget previously marked [x] steps.
```

## Known Gaps / Future Work

- `src/lib/index.ts` is currently empty (just re-export placeholder) — add library exports here
- `Design/` folder exists but is empty — consider adding design system files or component docs
- Consider adding deployment adapter for target environment if not using adapter-auto

---

_Generated from project analysis — this file provides instructional context for Qwen Code agents._
