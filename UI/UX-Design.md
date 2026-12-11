# UI/UX Design Guide

## Product direction

Design this application as a **focused daily task workspace** for one person. The
interface should make it easy to capture, find, update, and finish tasks without
adding dashboard complexity that does not support those jobs.

Use the task list as the primary product screen. The home page is a short entry
point to the workspace, not a separate marketing experience. Keep interface copy
in Indonesian and use the existing task statuses: `todo`, `in_progress`, and
`done`.

## Experience principles

- **Focus first:** make tasks and their next action more prominent than decoration.
- **Clear hierarchy:** each screen has one primary action; secondary and destructive
  actions are visually distinct.
- **Fast feedback:** show pending, success, validation, empty, and not-found states
  where an action or load can produce them.
- **Progressive enhancement:** task forms must work as standard SvelteKit POST
  forms; enhancement improves feedback but is not required for submission.
- **Responsive by default:** preserve the same task information and actions on
  small screens, adapting layout rather than hiding essential controls.

## Visual system

- Keep the current light, calm visual direction: pale neutral page background,
  white surfaces, dark readable text, and indigo as the primary action color.
- Use status color consistently: amber for `todo`, indigo for `in_progress`,
  green for `done`. Reserve red for destructive actions and overdue warnings.
- Use restrained borders and soft shadows to establish surface hierarchy. Avoid
  heavy gradients, excessive shadows, decorative charts, and competing accent colors.
- Keep spacing, radii, focus rings, and button heights consistent across routes.
- Prefer short Indonesian labels and sentence-case copy. Dates should be readable
  and consistently formatted.

## Information architecture and flows

### Task list (`/tasks`)

1. Show the page title and a prominent **Tugas baru** action.
2. Provide search and status filtering in one compact toolbar.
3. Show status totals as a secondary summary, not as the main content.
4. Present matching tasks in a responsive card/list layout. Each task exposes its
   title, status, optional description, due date, and available actions.
5. If there are no matches, explain that the list is empty and offer a next step:
   create a task or adjust the search/filter.
6. Preserve active search and status filters when navigating or changing filters
   where practical.

### Create task (`/tasks/new`)

1. Open a focused form with a clear title and a route back to the task list.
2. Ask for title first, then optional description, status, and due date.
3. Keep required/optional fields clear and show validation errors beside the field.
4. Disable the submit action while saving and display a clear pending label.
5. On success, return to `/tasks` and make the created task discoverable.

### Edit task (`/tasks/[id]`)

1. Load the task or show the existing not-found state.
2. Prefill editable fields and make the current status apparent.
3. Save through the route's POST action and show field errors or success feedback.
4. Keep navigation back to the task list visible.
5. Keep delete separate from save and require confirmation before deleting.

### Change status

Allow a task's status to be changed from the list without opening its detail page.
Use the existing server POST action, indicate the resulting status, and refresh or
update the visible task and summary consistently. Do not use a GET request for a
state-changing action.

### Delete task

1. Ask for confirmation before submitting.
2. Submit via POST to the server action.
3. On success, return to the task list and show the remaining tasks or empty state.
4. If deletion fails, surface the failure; do not make the task appear deleted.

## Interaction and accessibility rules

- Use native form controls and semantic headings, labels, buttons, and links.
- Every input must have a programmatic label; placeholders are examples, not labels.
- Keep keyboard focus visible, preserve a logical tab order, and make all actions
  keyboard-operable.
- Use `aria-live` for asynchronous pending/success feedback when appropriate.
- Do not communicate status, errors, or selection with color alone; include text or
  an accessible label.
- Give icon-only buttons accessible names and use confirmation for destructive
  actions.
- Respect reduced-motion preferences. Motion should be brief feedback, not a
  prerequisite for understanding or completing an action.

## Responsive behavior

- **Wide screens:** use available space for readable task cards and concise
  summaries; keep forms at a comfortable reading width.
- **Small screens:** stack filters and form fields, make primary actions easy to
  reach, and avoid horizontal scrolling.
- Keep all important task details and actions available at every viewport size.

## Implementation boundaries

- Keep route loading, FormData handling, action routing, and redirects in
  `src/routes/**/+page.server.ts`.
- Keep task UI in `src/lib/features/tasks/components/`; keep query and mutation
  logic in server-only modules.
- Use Svelte 5 runes for new component state and props.
- Validate submitted data with the established Zod schemas and preserve the
  existing `TaskActionResult` response shape.
- Never import `src/lib/server/**` into browser-side components.
- Reuse existing shared styles and components where possible; avoid introducing a
  second, conflicting visual system.

## Recommended implementation order

1. Establish shared typography, spacing, colors, focus states, and button styles.
2. Make `/tasks` the strongest screen: list hierarchy, filters, status summary,
   task actions, and empty state.
3. Align create and edit forms with the same field, validation, and submit patterns.
4. Refine mobile layouts and keyboard/accessibility behavior across the flows.
5. Review success, pending, validation, not-found, and destructive-action states.

Treat this file as design guidance, not a reason to change unrelated behavior.
Keep existing task capabilities and server boundaries intact while refining the
experience.
