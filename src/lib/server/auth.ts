import { randomBytes, scrypt, timingSafeEqual } from 'node:crypto';
import { promisify } from 'node:util';
import { and, eq, gt, lt } from 'drizzle-orm';
import { dbInstance } from './db';
import { sessions, users } from './db/schema';

const scryptAsync = promisify(scrypt);

export async function hashPassword(password: string): Promise<string> {
	const salt = randomBytes(16).toString('hex');
	const derived = (await scryptAsync(password, salt, 64)) as Buffer;
	return `scrypt:${salt}:${derived.toString('hex')}`;
}

export async function verifyPassword(password: string, stored: string): Promise<boolean> {
	const [algorithm, salt, expectedHex] = stored.split(':');
	if (algorithm !== 'scrypt' || !salt || !expectedHex) return false;

	const derived = (await scryptAsync(password, salt, 64)) as Buffer;
	const expected = Buffer.from(expectedHex, 'hex');
	return expected.length === derived.length && timingSafeEqual(expected, derived);
}

export async function createSession(userId: number): Promise<string> {
	const id = randomBytes(32).toString('base64url');
	const sessionId = await hashSessionId(id);
	const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);

	await dbInstance.insert(sessions).values({ id: sessionId, userId, expiresAt }).execute();
	return id;
}

export async function getUserFromSession(rawSessionId: string | undefined) {
	if (!rawSessionId) return null;
	const sessionId = await hashSessionId(rawSessionId);
	const now = new Date();

	const session = await dbInstance
		.select()
		.from(sessions)
		.where(and(eq(sessions.id, sessionId), gt(sessions.expiresAt, now)))
		.get();

	if (!session) return null;
	const user = await dbInstance.select().from(users).where(eq(users.id, session.userId)).get();
	return user ? { id: user.id, email: user.email } : null;
}

export async function invalidateSession(rawSessionId: string | undefined) {
	if (!rawSessionId) return;
	const sessionId = await hashSessionId(rawSessionId);
	await dbInstance.delete(sessions).where(eq(sessions.id, sessionId)).execute();
}

export async function invalidateExpiredSessions() {
	await dbInstance.delete(sessions).where(lt(sessions.expiresAt, new Date())).execute();
}

async function hashSessionId(value: string): Promise<string> {
	const { createHash } = await import('node:crypto');
	return createHash('sha256').update(value).digest('base64url');
}
