import { dbInstance } from './index';
import { tasks, type NewTask } from './schema';

/**
 * Seed the database with sample tasks.
 */
export async function seed() {
	await dbInstance.delete(tasks).execute();
	const initialTasks: NewTask[] = [
		{
			title: 'Welcome to the Task Manager',
			description: 'This is a sample task to get you started.',
			status: 'todo',
			dueDate: '2026-12-31'
		},
		{
			title: 'Explore Svelte 5 Runes',
			description: 'Learn about $state, $derived, and $effect.',
			status: 'in_progress',
			dueDate: '2026-12-20'
		},
		{
			title: 'Master Drizzle ORM',
			description: 'Learn how to use Drizzle with SQLite.',
			status: 'done',
			dueDate: '2026-12-01'
		}
	];

	for (const task of initialTasks) {
		await dbInstance.insert(tasks).values(task).execute();
	}

	console.log('Database seeded successfully!');
}

seed().catch((error) => {
	console.error(error);
	process.exitCode = 1;
});
