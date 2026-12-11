import { error, fail, redirect } from '@sveltejs/kit';
import type { Actions, PageServerLoad } from './$types';
import { getTaskById, updateTask, deleteTask } from '../../../lib/features/tasks/server/mutations';
import { updateTaskSchema } from '../../../lib/server/db/validate';
import { writeAuditLog } from '../../../lib/server/audit';

export const load: PageServerLoad = async ({ params, locals }) => {
	if (!locals.user) throw redirect(303, '/login');
	const id = Number(params.id);
	if (!Number.isInteger(id) || id <= 0) {
		throw error(404, 'Tugas tidak ditemukan');
	}

	const task = await getTaskById(id, locals.user.id);
	if (!task) {
		throw error(404, 'Tugas tidak ditemukan');
	}
	return { task };
};

export const actions: Actions = {
	update: async ({ request, params, locals }) => {
		if (!locals.user) throw redirect(303, '/login');
		const id = Number(params.id);
		if (!Number.isInteger(id) || id <= 0)
			return fail(400, { success: false, message: 'ID tugas tidak valid' });
		if (!(await getTaskById(id, locals.user.id)))
			return fail(404, { success: false, message: 'Tugas tidak ditemukan' });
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

		await updateTask(id, locals.user.id, result.data);
		await writeAuditLog({
			userId: locals.user.id,
			action: 'update',
			resource: 'task',
			resourceId: id
		});

		return {
			success: true,
			message: 'Tugas berhasil diperbarui'
		};
	},

	delete: async ({ params, locals }) => {
		if (!locals.user) throw redirect(303, '/login');
		const id = Number(params.id);

		if (isNaN(id)) {
			return fail(400, {
				success: false,
				message: 'ID tugas tidak valid'
			});
		}

		if (!(await deleteTask(id, locals.user.id)))
			return fail(404, { success: false, message: 'Tugas tidak ditemukan' });
		await writeAuditLog({
			userId: locals.user.id,
			action: 'delete',
			resource: 'task',
			resourceId: id
		});
		throw redirect(303, '/tasks');
	}
};
