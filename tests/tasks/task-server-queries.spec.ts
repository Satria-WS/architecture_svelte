import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';

let sqliteInstance: { exec: (sql: string) => void; close: () => void };
let getTasks: typeof import('../../src/lib/features/tasks/server/queries').getTasks;
let getTaskById: typeof import('../../src/lib/features/tasks/server/queries').getTaskById;
let getTaskStats: typeof import('../../src/lib/features/tasks/server/queries').getTaskStats;
let createTask: typeof import('../../src/lib/features/tasks/server/mutations').createTask;
let updateTask: typeof import('../../src/lib/features/tasks/server/mutations').updateTask;
let deleteTask: typeof import('../../src/lib/features/tasks/server/mutations').deleteTask;
let toggleTaskStatus: typeof import('../../src/lib/features/tasks/server/mutations').toggleTaskStatus;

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
		CREATE TABLE tasks (
			id INTEGER PRIMARY KEY AUTOINCREMENT,
			title TEXT NOT NULL,
			description TEXT,
			status TEXT NOT NULL DEFAULT 'todo',
			due_date TEXT,
			created_at INTEGER,
			updated_at INTEGER
		);
	`);
});

afterAll(() => sqliteInstance.close());

describe('Task server functions', () => {
	it('creates and retrieves tasks', async () => {
		const created = await createTask({
			title: 'Server task',
			description: 'Created through the server module',
			status: 'todo',
			dueDate: '2026-12-31'
		});
		expect(created.id).toBeGreaterThan(0);
		expect(await getTaskById(created.id)).toMatchObject({ title: 'Server task' });
		expect(await getTasks({ search: '', status: '' })).toHaveLength(1);
	});

	it('filters tasks by status and search text', async () => {
		await createTask({ title: 'Find me', description: 'Alpha', status: 'todo', dueDate: null });
		await createTask({ title: 'Other', description: 'Beta', status: 'done', dueDate: null });
		expect(await getTasks({ search: 'Find', status: '' })).toHaveLength(1);
		expect(await getTasks({ search: '', status: 'done' })).toHaveLength(1);
	});

	it('updates and toggles task status', async () => {
		const created = await createTask({
			title: 'Update me',
			description: null,
			status: 'todo',
			dueDate: null
		});
		await updateTask(created.id, { title: 'Updated', status: 'in_progress' });
		expect(await getTaskById(created.id)).toMatchObject({
			title: 'Updated',
			status: 'in_progress'
		});
		const toggled = await toggleTaskStatus(created.id);
		expect(toggled.status).toBe('done');
	});

	it('deletes tasks and reports not-found', async () => {
		const created = await createTask({
			title: 'Delete me',
			description: null,
			status: 'todo',
			dueDate: null
		});
		expect(await deleteTask(created.id)).toBe(true);
		expect(await getTaskById(created.id)).toBeUndefined();
		expect(await getTaskById(999999)).toBeUndefined();
	});

	it('reports task counts by status', async () => {
		await createTask({ title: 'One', description: null, status: 'todo', dueDate: null });
		await createTask({ title: 'Two', description: null, status: 'in_progress', dueDate: null });
		await createTask({ title: 'Three', description: null, status: 'done', dueDate: null });
		expect(await getTaskStats()).toEqual({ todo: 1, in_progress: 1, done: 1 });
	});
});
