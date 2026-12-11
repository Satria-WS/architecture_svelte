import { fail, redirect } from '@sveltejs/kit';
import { eq } from 'drizzle-orm';
import type { Actions, PageServerLoad } from './$types';
import { dbInstance } from '../../lib/server/db';
import { users } from '../../lib/server/db/schema';
import { createSession, verifyPassword } from '../../lib/server/auth';
import { writeAuditLog } from '../../lib/server/audit';

const failedAttempts = new Map<string, { count: number; until: number }>();

export const load: PageServerLoad = async ({ locals, url }) => {
	if (locals.user) throw redirect(303, safeRedirect(url.searchParams.get('redirect')));
	return {};
};

export const actions: Actions = {
	default: async ({ request, cookies, url, getClientAddress }) => {
		const form = await request.formData();
		const emailValue = form.get('email');
		const passwordValue = form.get('password');
		const email = typeof emailValue === 'string' ? emailValue.trim().toLowerCase() : '';
		const password = typeof passwordValue === 'string' ? passwordValue : '';
		const ip = getClientAddress();
		const key = `${ip}:${email}`;
		const state = failedAttempts.get(key);

		if (state && state.until > Date.now()) {
			return fail(429, { success: false, message: 'Terlalu banyak percobaan. Coba lagi nanti.' });
		}
		if (state && state.until <= Date.now()) failedAttempts.delete(key);

		const user = await dbInstance.select().from(users).where(eq(users.email, email)).get();
		const valid = user ? await verifyPassword(password, user.passwordHash) : false;

		if (!valid || !user) {
			const next = failedAttempts.get(key);
			const count = (next?.count ?? 0) + 1;
			failedAttempts.set(key, {
				count,
				until: count >= 5 ? Date.now() + 15 * 60 * 1000 : 0
			});
			await writeAuditLog({
				userId: null,
				action: 'login',
				resource: 'session'
			});
			return fail(401, { success: false, message: 'Email atau kata sandi tidak valid.' });
		}

		failedAttempts.delete(key);
		const sessionId = await createSession(user.id);
		cookies.set('session', sessionId, {
			path: '/',
			httpOnly: true,
			sameSite: 'strict',
			secure: url.protocol === 'https:',
			maxAge: 7 * 24 * 60 * 60
		});
		await writeAuditLog({ userId: user.id, action: 'login', resource: 'session' });
		throw redirect(303, safeRedirect(url.searchParams.get('redirect')));
	}
};

function safeRedirect(value: string | null) {
	return value && value.startsWith('/') && !value.startsWith('//') ? value : '/tasks';
}
