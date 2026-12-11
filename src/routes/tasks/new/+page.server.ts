// New task form server logic
// Handles task creation and returns the created task for confirmation.
import { fail, redirect } from '@sveltejs/kit';
import type { Actions, PageServerLoad } from './$types';
import * as mutations from '../../../lib/features/tasks/server/mutations';
import { createTaskSchema } from '../../../lib/server/db/validate';
import { writeAuditLog } from '../../../lib/server/audit';

export const load: PageServerLoad = async () => {
	// Pre-load an empty task form
	return {};
};

export const actions: Actions = {
	default: async ({ request, locals }) => {
		if (!locals.user) throw redirect(303, '/login');
		const formData = await request.formData();
		const result = createTaskSchema.safeParse(Object.fromEntries(formData));
		if (!result.success) {
			return fail(400, {
				success: false,
				message: 'Validasi gagal',
				errors: result.error.flatten().fieldErrors
			});
		}

		const task = await mutations.createTask({
			ownerId: locals.user.id,
			...result.data,
			description: result.data.description ?? null,
			dueDate: result.data.dueDate ?? null
		});
		await writeAuditLog({
			userId: locals.user.id,
			action: 'create',
			resource: 'task',
			resourceId: task.id
		});
		throw redirect(303, '/tasks');
	}
};
