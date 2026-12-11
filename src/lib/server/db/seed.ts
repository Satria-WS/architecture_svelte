import dotenv from 'dotenv';
import type { NewTask } from './schema';

dotenv.config();

export async function seed() {
	const [{ dbInstance }, { tasks, users }, { env }, { hashPassword }, { eq, isNull }] =
		await Promise.all([
			import('./index'),
			import('./schema'),
			import('../env'),
			import('../auth'),
			import('drizzle-orm')
		]);
	if (!env.ADMIN_EMAIL || !env.ADMIN_PASSWORD) {
		throw new Error('ADMIN_EMAIL and ADMIN_PASSWORD are required to seed the database');
	}

	let admin = await dbInstance
		.select()
		.from(users)
		.where(eq(users.email, env.ADMIN_EMAIL.toLowerCase()))
		.get();
	if (!admin) {
		[admin] = await dbInstance
			.insert(users)
			.values({
				email: env.ADMIN_EMAIL.toLowerCase(),
				passwordHash: await hashPassword(env.ADMIN_PASSWORD)
			})
			.returning();
	}

	await dbInstance.update(tasks).set({ ownerId: admin.id }).where(isNull(tasks.ownerId)).execute();
	const initialTasks: NewTask[] = [
		{
			ownerId: admin.id,
			title: 'Welcome to the Task Manager',
			description: 'This is a sample task to get you started.',
			status: 'todo',
			dueDate: '2026-12-31'
		},
		{
			ownerId: admin.id,
			title: 'Explore Svelte 5 Runes',
			description: 'Learn about $state, $derived, and $effect.',
			status: 'in_progress',
			dueDate: '2026-12-20'
		},
		{
			ownerId: admin.id,
			title: 'Master Drizzle ORM',
			description: 'Learn how to use Drizzle with SQLite.',
			status: 'done',
			dueDate: '2026-12-01'
		}
	];

	const existingWelcome = await dbInstance
		.select({ id: tasks.id })
		.from(tasks)
		.where(eq(tasks.title, 'Welcome to the Task Manager'))
		.get();

	if (!existingWelcome) {
		for (const task of initialTasks) {
			await dbInstance.insert(tasks).values(task).execute();
		}
	}

	console.log('Database seeded successfully!');
}

seed().catch((error) => {
	console.error(error);
	process.exitCode = 1;
});
