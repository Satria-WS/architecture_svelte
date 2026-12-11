import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';

type RegisterActions = typeof import('../../src/routes/register/+page.server').actions;

let sqliteInstance: { exec: (sql: string) => void; close: () => void };
let dbInstance: typeof import('../../src/lib/server/db/index').dbInstance;
let users: typeof import('../../src/lib/server/db/schema').users;
let sessions: typeof import('../../src/lib/server/db/schema').sessions;
let auditLogs: typeof import('../../src/lib/server/db/schema').auditLogs;
let verifyPassword: typeof import('../../src/lib/server/auth').verifyPassword;
let getUserFromSession: typeof import('../../src/lib/server/auth').getUserFromSession;
let registerAction: RegisterActions['default'];

beforeAll(async () => {
	process.env.DATABASE_URL = ':memory:';
	const db = await import('../../src/lib/server/db/index');
	const schema = await import('../../src/lib/server/db/schema');
	const auth = await import('../../src/lib/server/auth');
	sqliteInstance = db.sqliteInstance;
	dbInstance = db.dbInstance;
	users = schema.users;
	sessions = schema.sessions;
	auditLogs = schema.auditLogs;
	verifyPassword = auth.verifyPassword;
	getUserFromSession = auth.getUserFromSession;
	registerAction = (await import('../../src/routes/register/+page.server')).actions.default;
});

beforeEach(() => {
	sqliteInstance.exec(`
		DROP TABLE IF EXISTS audit_logs;
		DROP TABLE IF EXISTS sessions;
		DROP TABLE IF EXISTS users;
		CREATE TABLE users (
			id INTEGER PRIMARY KEY AUTOINCREMENT,
			email TEXT NOT NULL UNIQUE,
			password_hash TEXT NOT NULL,
			created_at INTEGER NOT NULL DEFAULT 0
		);
		CREATE TABLE sessions (
			id TEXT PRIMARY KEY NOT NULL,
			user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
			expires_at INTEGER NOT NULL
		);
		CREATE TABLE audit_logs (
			id INTEGER PRIMARY KEY AUTOINCREMENT,
			user_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
			action TEXT NOT NULL,
			resource TEXT NOT NULL,
			resource_id INTEGER,
			created_at INTEGER NOT NULL DEFAULT 0
		);
	`);
});

afterAll(() => sqliteInstance.close());

function makeEvent(email: string, password: string) {
	const form = new URLSearchParams({ email, password });
	const event = {
		request: new Request('http://localhost/register', {
			method: 'POST',
			headers: { 'content-type': 'application/x-www-form-urlencoded' },
			body: form
		}),
		cookies: { set: vi.fn() },
		url: new URL('http://localhost/register')
	};
	return event as unknown as Parameters<RegisterActions['default']>[0];
}

describe('registration action', () => {
	it('rejects invalid input without creating an account or session', async () => {
		const result = await registerAction(makeEvent('not-an-email', 'short'));

		expect(result).toMatchObject({
			status: 400,
			data: { success: false, errors: { email: expect.any(Array), password: expect.any(Array) } }
		});
		expect(await dbInstance.select().from(users).all()).toHaveLength(0);
		expect(await dbInstance.select().from(sessions).all()).toHaveLength(0);
	});

	it('normalizes email, stores a password hash, creates a session, and redirects', async () => {
		const event = makeEvent('  Person@Example.com  ', 'a-secure-password');
		let redirectError: unknown;

		try {
			await registerAction(event);
		} catch (error) {
			redirectError = error;
		}

		expect(redirectError).toMatchObject({ status: 303, location: '/tasks' });
		const [user] = await dbInstance.select().from(users).all();
		expect(user.email).toBe('person@example.com');
		expect(user.passwordHash).toMatch(/^scrypt:/);
		expect(await verifyPassword('a-secure-password', user.passwordHash)).toBe(true);

		const sessionId = vi.mocked(event.cookies.set).mock.calls[0]?.[1];
		expect(sessionId).toBeTruthy();
		expect(await getUserFromSession(sessionId)).toMatchObject({ id: user.id, email: user.email });
		expect(await dbInstance.select().from(auditLogs).all()).toMatchObject([
			{ userId: user.id, action: 'register', resource: 'user', resourceId: user.id }
		]);
	});

	it('handles duplicate email without creating a second account or session', async () => {
		let redirectError: unknown;
		const firstEvent = makeEvent('same@example.com', 'a-secure-password');
		try {
			await registerAction(firstEvent);
		} catch (error) {
			redirectError = error;
		}
		expect(redirectError).toMatchObject({ status: 303, location: '/tasks' });

		const duplicateEvent = makeEvent(' SAME@example.com ', 'another-secure-password');
		const result = await registerAction(duplicateEvent);

		expect(result).toMatchObject({
			status: 400,
			data: { success: false, message: 'Email tersebut sudah terdaftar.' }
		});
		expect(await dbInstance.select().from(users).all()).toHaveLength(1);
		expect(await dbInstance.select().from(sessions).all()).toHaveLength(1);
		expect(vi.mocked(duplicateEvent.cookies.set)).not.toHaveBeenCalled();
	});
});
