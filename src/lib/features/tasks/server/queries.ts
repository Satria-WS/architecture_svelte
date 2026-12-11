import { and, eq, like, sql } from 'drizzle-orm';
import { dbInstance, tasks } from '../../../server/db/index';
import { STATUS_ORDER } from '../schema';

/**
 * Fetch the task list, optionally filtered by search text and status.
 *
 * `like(...)` is used for the search so that the pattern is case-insensitive.
 */
export async function getTasks(
	ownerId: number,
	filter: {
		search: string;
		status: '' | 'todo' | 'in_progress' | 'done';
	}
) {
	const conditions = [
		eq(tasks.ownerId, ownerId),
		...(!filter.status ? [] : [eq(tasks.status, filter.status)])
	];

	if (filter.search) {
		conditions.push(
			like(sql`(${tasks.title} || ' ' || ${tasks.description})`, `%${filter.search}%`)
		);
	}

	const results = await dbInstance
		.select()
		.from(tasks)
		.where(and(...conditions))
		.all();
	return results;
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
 * Fetch per-status counts.
 */
export async function getTaskStats(ownerId: number) {
	const counts: Record<string, number> = { todo: 0, in_progress: 0, done: 0 };

	for (const status of STATUS_ORDER) {
		const task = await dbInstance
			.select({
				count: sql<number>`count(*)`
			})
			.from(tasks)
			.where(and(eq(tasks.ownerId, ownerId), eq(tasks.status, status)))
			.get();

		counts[status] = task?.count || 0;
	}

	return {
		todo: counts.todo,
		in_progress: counts.in_progress,
		done: counts.done
	};
}
