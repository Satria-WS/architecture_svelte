import { integer, sqliteTable, text } from 'drizzle-orm/sqlite-core';

/**
 * The `tasks` table backing the CRUD Task Manager application.
 *
 * `created_at` / `updated_at` are stored as epoch milliseconds so they can be
 * rendered directly by the browser without a second conversion step.
 */
export const tasks = sqliteTable('tasks', {
	id: integer('id').primaryKey(),
	title: text('title')
		.notNull()
		.$defaultFn(() => 'new task'),
	description: text('description'),
	status: text('status', { enum: ['todo', 'in_progress', 'done'] })
		.notNull()
		.default('todo'),
	dueDate: text('due_date'),
	createdAt: integer('created_at', { mode: 'timestamp' }).defaultNow(),
	updatedAt: integer('updated_at', { mode: 'timestamp' }).defaultNow()
});

export type Task = typeof tasks.$inferSelect;
export type NewTask = typeof tasks.$inferInsert;

/**
 * Status labels used across the application (both the raw value and the
 * human-readable label).
 */
export const STATUS_ORDER = ['todo', 'in_progress', 'done'] as const;

export type Status = (typeof STATUS_ORDER)[number];
export type StatusLabel = 'Todo' | 'In Progress' | 'Done';

export const STATUS_LABELS: Record<Status, StatusLabel> = {
	todo: 'Todo',
	in_progress: 'In Progress',
	done: 'Done'
};
