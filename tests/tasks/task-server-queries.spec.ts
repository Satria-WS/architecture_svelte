import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';

let sqliteInstance: { exec: (sql: string) => void; close: () => void };
let getTasks: typeof import('../../src/lib/features/tasks/server/queries').getTasks;
let getTaskById: typeof import('../../src/lib/features/tasks/server/queries').getTaskById;
let getTaskStats: typeof import('../../src/lib/features/tasks/server/queries').getTaskStats;
let createTask: typeof import('../../src/lib/features/tasks/server/mutations').createTask;
let updateTask: typeof import('../../src/lib/features/tasks/server/mutations').updateTask;
let deleteTask: typeof import('../../src/lib/features/tasks/server/mutations').deleteTask;
let toggleTaskStatus: typeof import('../../src/lib/features/tasks/server/mutations').toggleTaskStatus;
let ownerId: number;

beforeAll(async () => {
	process.env.DATABASE_URL = ':memory:';
	const db = await import('../../src/lib/server/db/index');
	const queries = await import('../../src/lib/features/tasks/server/queries');
	const mutations = await import('../../src/lib/features/tasks/server/mutations');
	sqliteInstance = db.sqliteInstance;
	getTasks = queries.getTasks;
	getTaskById = queries.getTaskById;
	getTaskStats = queries.getTaskStats;
	createTask = mutations.createTask;
	updateTask = mutations.updateTask;
	deleteTask = mutations.deleteTask;
	toggleTaskStatus = mutations.toggleTaskStatus;
});

beforeEach(() => {
	sqliteInstance.exec(`
		DROP TABLE IF EXISTS tasks;
		DROP TABLE IF EXISTS users;
		CREATE TABLE users (
			id INTEGER PRIMARY KEY AUTOINCREMENT,
			email TEXT NOT NULL UNIQUE,
			password_hash TEXT NOT NULL,
			created_at INTEGER
		);
		CREATE TABLE tasks (
			id INTEGER PRIMARY KEY AUTOINCREMENT,
			owner_id INTEGER NOT NULL,
			title TEXT NOT NULL,
			description TEXT,
			status TEXT NOT NULL DEFAULT 'todo',
			due_date TEXT,
			created_at INTEGER,
			updated_at INTEGER
		);
		INSERT INTO users (email, password_hash) VALUES ('test@example.com', 'test');
		INSERT INTO users (email, password_hash) VALUES ('other@example.com', 'test');
	`);
	ownerId = 1;
});

afterAll(() => sqliteInstance.close());

describe('Task server functions', () => {
	it('creates and retrieves tasks', async () => {
		const created = await createTask({
			ownerId,
			title: 'Server task',
			description: 'Created through the server module',
			status: 'todo',
			dueDate: '2026-12-31'
		});
		expect(created.id).toBeGreaterThan(0);
		expect(await getTaskById(created.id, ownerId)).toMatchObject({ title: 'Server task' });
		expect(await getTasks(ownerId, { search: '', status: '' })).toHaveLength(1);
	});

	it('filters tasks by status and search text', async () => {
		await createTask({
			ownerId,
			title: 'Find me',
			description: 'Alpha',
			status: 'todo',
			dueDate: null
		});
		await createTask({
			ownerId,
			title: 'Other',
			description: 'Beta',
			status: 'done',
			dueDate: null
		});
		expect(await getTasks(ownerId, { search: 'Find', status: '' })).toHaveLength(1);
		expect(await getTasks(ownerId, { search: '', status: 'done' })).toHaveLength(1);
	});

	it('updates and toggles task status', async () => {
		const created = await createTask({
			ownerId,
			title: 'Update me',
			description: null,
			status: 'todo',
			dueDate: null
		});
		await updateTask(created.id, ownerId, { title: 'Updated', status: 'in_progress' });
		expect(await getTaskById(created.id, ownerId)).toMatchObject({
			title: 'Updated',
			status: 'in_progress'
		});
		const toggled = await toggleTaskStatus(created.id, ownerId);
		expect(toggled.status).toBe('done');
	});

	it('deletes tasks and reports not-found', async () => {
		const created = await createTask({
			ownerId,
			title: 'Delete me',
			description: null,
			status: 'todo',
			dueDate: null
		});
		expect(await deleteTask(created.id, ownerId)).toBe(true);
		expect(await getTaskById(created.id, ownerId)).toBeUndefined();
		expect(await getTaskById(999999, ownerId)).toBeUndefined();
	});

	it('reports task counts by status', async () => {
		await createTask({ ownerId, title: 'One', description: null, status: 'todo', dueDate: null });
		await createTask({
			ownerId,
			title: 'Two',
			description: null,
			status: 'in_progress',
			dueDate: null
		});
		await createTask({ ownerId, title: 'Three', description: null, status: 'done', dueDate: null });
		expect(await getTaskStats(ownerId)).toEqual({ todo: 1, in_progress: 1, done: 1 });
	});

	it('does not allow another owner to read or mutate a task', async () => {
		const created = await createTask({
			ownerId,
			title: 'Private task',
			description: null,
			status: 'todo',
			dueDate: null
		});

		expect(await getTaskById(created.id, 2)).toBeUndefined();
		await expect(updateTask(created.id, 2, { title: 'Stolen' })).rejects.toThrow('Task not found');
		expect(await deleteTask(created.id, 2)).toBe(false);
		expect(await getTaskById(created.id, ownerId)).toMatchObject({ title: 'Private task' });
	});
});
