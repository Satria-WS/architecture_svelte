import { and, eq } from 'drizzle-orm';
import type { NewTask } from './schema';
import { dbInstance, tasks } from './index';
import { users } from './schema';

export async function createUser(email: string, passwordHash: string) {
	const [user] = await dbInstance
		.insert(users)
		.values({ email, passwordHash })
		.onConflictDoNothing({ target: users.email })
		.returning();
	return user ?? null;
}

/**
 * Create a new task record.
 *
 * The caller is responsible for validating the payload first — see
 * `src/lib/server/db/validate.ts`.
 */
export async function createTask(data: NewTask) {
	const [result] = await dbInstance.insert(tasks).values(data).returning();
	return result;
}

/**
 * Update an existing task record.
 *
 * Fields omitted from `data` are left untouched.
 */
export async function updateTask(id: number, ownerId: number, data: Partial<NewTask>) {
	const [result] = await dbInstance
		.update(tasks)
		.set({
			...(data.title === undefined ? {} : { title: data.title }),
			...(data.description === undefined ? {} : { description: data.description }),
			...(data.status === undefined ? {} : { status: data.status }),
			...(data.dueDate === undefined ? {} : { dueDate: data.dueDate }),
			updatedAt: new Date()
		})
		.where(and(eq(tasks.id, id), eq(tasks.ownerId, ownerId)))
		.returning();

	if (!result) {
		throw new Error('Task not found');
	}

	return result;
}

/**
 * Delete a task record by ID.
 */
export async function deleteTask(id: number, ownerId: number) {
	const result = await dbInstance
		.delete(tasks)
		.where(and(eq(tasks.id, id), eq(tasks.ownerId, ownerId)))
		.execute();
	return result.changes > 0;
}

/**
 * Fetch a single task record by ID.
 */
export async function getTaskById(id: number, ownerId: number) {
	const task = await dbInstance
		.select()
		.from(tasks)
		.where(and(eq(tasks.id, id), eq(tasks.ownerId, ownerId)))
		.get();
	return task;
}

/**
 * Cycle a task through the status pipeline: todo → in_progress → done → todo.
 */
export async function toggleTaskStatus(id: number, ownerId: number) {
	const task = await dbInstance
		.select()
		.from(tasks)
		.where(and(eq(tasks.id, id), eq(tasks.ownerId, ownerId)))
		.get();

	if (!task) {
		throw new Error('Task not found');
	}

	const statusOrder = ['todo', 'in_progress', 'done'] as const;
	const currentStatus = task.status as (typeof statusOrder)[number];
	const currentIndex = statusOrder.indexOf(currentStatus);
	const nextIndex = (currentIndex + 1) % statusOrder.length;

	return await updateTask(id, ownerId, {
		status: statusOrder[nextIndex],
		updatedAt: new Date()
	});
}

export type { NewTask };
