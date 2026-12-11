import dotenv from 'dotenv';

dotenv.config();

async function resetAdminPassword() {
	const [{ dbInstance }, { users, sessions }, { env }, { hashPassword }, { eq }] =
		await Promise.all([
			import('../src/lib/server/db'),
			import('../src/lib/server/db/schema'),
			import('../src/lib/server/env'),
			import('../src/lib/server/auth'),
			import('drizzle-orm')
		]);

	if (!env.ADMIN_EMAIL || !env.ADMIN_PASSWORD) {
		throw new Error('ADMIN_EMAIL and ADMIN_PASSWORD must be set in .env');
	}

	const email = env.ADMIN_EMAIL.toLowerCase();
	const user = await dbInstance.select().from(users).where(eq(users.email, email)).get();
	const passwordHash = await hashPassword(env.ADMIN_PASSWORD);

	if (user) {
		await dbInstance.update(users).set({ passwordHash }).where(eq(users.id, user.id)).execute();
		await dbInstance.delete(sessions).where(eq(sessions.userId, user.id)).execute();
	} else {
		await dbInstance.insert(users).values({ email, passwordHash }).execute();
	}

	console.log('Admin password updated. Existing sessions were revoked.');
}

resetAdminPassword().catch((error: unknown) => {
	console.error('Failed to reset admin password:', error);
	process.exitCode = 1;
});
