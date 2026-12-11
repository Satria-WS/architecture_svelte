// Task toggle route server logic
import { error, redirect } from '@sveltejs/kit';
import type { Actions, PageServerLoad } from './$types';
import * as mutations from '../../../../lib/features/tasks/server/mutations';
import { writeAuditLog } from '../../../../lib/server/audit';

export const load: PageServerLoad = async ({ params, locals }) => {
	if (!locals.user) throw redirect(303, '/login');
	const id = parseInt(params.id);

	if (isNaN(id) || id <= 0) {
		throw error(404, 'Invalid task ID');
	}

	const task = await (
		await import('../../../../lib/features/tasks/server/queries')
	).getTaskById(id, locals.user.id);

	if (!task) {
		throw error(404, 'Task not found');
	}

	return { task };
};

export const actions: Actions = {
	toggle: async ({ params, locals }) => {
		if (!locals.user) throw redirect(303, '/login');
		const id = parseInt(params.id);
		const result = await mutations.toggleTaskStatus(id, locals.user.id);
		await writeAuditLog({
			userId: locals.user.id,
			action: 'toggle',
			resource: 'task',
			resourceId: id
		});

		return {
			success: true,
			message: `Status changed to ${result.status}`,
			status: result.status
		};
	}
};
