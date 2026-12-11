// Task toggle route server logic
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
	toggle: async ({ params }) => {
		const id = parseInt(params.id);
		const result = await mutations.toggleTaskStatus(id);

		return {
			success: true,
			message: `Status changed to ${result.status}`,
			status: result.status
		};
	}
};
