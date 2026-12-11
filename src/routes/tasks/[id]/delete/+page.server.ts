// Task delete route server logic
import { error } from '@sveltejs/kit';
import type { Actions, PageServerLoad } from './$types';
import * as mutations from '../../../../lib/features/tasks/server/mutations';

export const load: PageServerLoad = async ({ params }) => {
	const id = parseInt(params.id);

	if (isNaN(id) || id <= 0) {
		throw error(404, 'Invalid task ID');
	}

	const task = await (
		await import('../../../../lib/features/tasks/server/queries')
	).getTaskById(id);

	if (!task) {
		throw error(404, 'Task not found');
	}

	return { task };
};

export const actions: Actions = {
	delete: async ({ params }) => {
		const id = parseInt(params.id);

		try {
			await mutations.deleteTask(id);
			return {
				success: true,
				message: 'Task deleted successfully!',
				redirect: '/tasks'
			};
		} catch (err) {
			console.error('Delete failed:', err);
			throw error(500, 'Failed to delete task');
		}
	}
};
