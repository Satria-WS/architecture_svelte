import { error, fail, redirect } from '@sveltejs/kit';
import type { Actions, PageServerLoad } from './$types';
import { getTaskById, updateTask, deleteTask } from '../../../lib/features/tasks/server/mutations';
import { updateTaskSchema } from '../../../lib/server/db/validate';

export const load: PageServerLoad = async ({ params }) => {
	const id = Number(params.id);
	if (!Number.isInteger(id) || id <= 0) {
		throw error(404, 'Tugas tidak ditemukan');
	}

	const task = await getTaskById(id);
	if (!task) {
		throw error(404, 'Tugas tidak ditemukan');
	}
	return { task };
};

export const actions: Actions = {
	update: async ({ request, params }) => {
		const id = Number(params.id);
		const formData = await request.formData();
		const data = Object.fromEntries(formData);

		const result = updateTaskSchema.safeParse(data);

		if (!result.success) {
			return fail(400, {
				success: false,
				message: 'Validasi gagal',
				errors: result.error.flatten().fieldErrors
			});
		}

		await updateTask(id, result.data);

		return {
			success: true,
			message: 'Tugas berhasil diperbarui'
		};
	},

	delete: async ({ params }) => {
		const id = Number(params.id);

		if (isNaN(id)) {
			return fail(400, {
				success: false,
				message: 'ID tugas tidak valid'
			});
		}

		await deleteTask(id);
		throw redirect(303, '/tasks');
	}
};
