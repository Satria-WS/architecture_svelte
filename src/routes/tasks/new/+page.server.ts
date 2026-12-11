// New task form server logic
// Handles task creation and returns the created task for confirmation.
import { fail, redirect } from '@sveltejs/kit';
import type { Actions, PageServerLoad } from './$types';
import * as mutations from '../../../lib/features/tasks/server/mutations';
import { createTaskSchema } from '../../../lib/server/db/validate';

export const load: PageServerLoad = async () => {
	// Pre-load an empty task form
	return {};
};

export const actions: Actions = {
	default: async ({ request }) => {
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
			...result.data,
			description: result.data.description ?? null,
			dueDate: result.data.dueDate ?? null
		});
		throw redirect(303, '/tasks');
	}
};
