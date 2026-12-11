import { sqliteTable, text, integer, index } from 'drizzle-orm/sqlite-core';

export const users = sqliteTable('users', {
	id: integer('id').primaryKey({ autoIncrement: true }),
	email: text('email').notNull().unique(),
	passwordHash: text('password_hash').notNull(),
	createdAt: integer('created_at', { mode: 'timestamp' }).notNull().default(new Date())
});

export const sessions = sqliteTable(
	'sessions',
	{
		id: text('id').primaryKey(),
		userId: integer('user_id')
			.notNull()
			.references(() => users.id, { onDelete: 'cascade' }),
		expiresAt: integer('expires_at', { mode: 'timestamp' }).notNull()
	},
	(table) => [index('sessions_expires_at_idx').on(table.expiresAt)]
);

export const auditLogs = sqliteTable('audit_logs', {
	id: integer('id').primaryKey({ autoIncrement: true }),
	userId: integer('user_id').references(() => users.id, { onDelete: 'set null' }),
	action: text('action').notNull(),
	resource: text('resource').notNull(),
	resourceId: integer('resource_id'),
	createdAt: integer('created_at', { mode: 'timestamp' }).notNull().default(new Date())
});

export const tasks = sqliteTable(
	'tasks',
	{
		id: integer('id').primaryKey({ autoIncrement: true }),
		ownerId: integer('owner_id')
			.notNull()
			.references(() => users.id, { onDelete: 'cascade' }),
		title: text('title').notNull(),
		description: text('description'),
		status: text('status', { enum: ['todo', 'in_progress', 'done'] })
			.notNull()
			.default('todo'),
		dueDate: text('due_date'),
		createdAt: integer('created_at', { mode: 'timestamp' }).default(new Date()),
		updatedAt: integer('updated_at', { mode: 'timestamp' }).default(new Date())
	},
	(table) => [
		index('tasks_owner_status_idx').on(table.ownerId, table.status),
		index('tasks_owner_due_date_idx').on(table.ownerId, table.dueDate)
	]
);

export const task = tasks;
export type Task = typeof tasks.$inferSelect;
export type NewTask = typeof tasks.$inferInsert;
export type User = typeof users.$inferSelect;
