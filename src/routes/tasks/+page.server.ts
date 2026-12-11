import { fail, redirect } from '@sveltejs/kit';
import type { Actions, PageServerLoad } from './$types';
import { getTasks, getTaskStats } from '../../lib/features/tasks/server/queries';
import {
	createTask,
	deleteTask,
	toggleTaskStatus,
	getTaskById
} from '../../lib/features/tasks/server/mutations';
import { createTaskSchema } from '../../lib/server/db/validate';
import { writeAuditLog } from '../../lib/server/audit';

export const load: PageServerLoad = async ({ url, locals }) => {
	if (!locals.user) throw redirect(303, '/login');
	const search = url.searchParams.get('search') ?? '';
	const requestedStatus = url.searchParams.get('status');
	const status =
		requestedStatus === 'todo' || requestedStatus === 'in_progress' || requestedStatus === 'done'
			? requestedStatus
			: '';

	return {
		tasks: await getTasks(locals.user.id, {
			search,
			status
		}),
		stats: await getTaskStats(locals.user.id),
		search,
		statusFilter: status
	};
};

export const actions: Actions = {
	create: async ({ request, locals }) => {
		if (!locals.user) throw redirect(303, '/login');
		const formData = await request.formData();
		const data = Object.fromEntries(formData);

		const result = createTaskSchema.safeParse(data);

		if (!result.success) {
			return fail(400, {
				success: false,
				message: 'Validasi gagal',
				errors: result.error.flatten().fieldErrors
			});
		}

		await createTask({
			ownerId: locals.user.id,
			...result.data,
			description: result.data.description ?? null,
			dueDate: result.data.dueDate ?? null
		});

		await writeAuditLog({ userId: locals.user.id, action: 'create', resource: 'task' });
		return {
			success: true,
			message: 'Tugas berhasil dibuat'
		};
	},
	toggle: async ({ request, locals }) => {
		if (!locals.user) throw redirect(303, '/login');
		const formData = await request.formData();
		const id = Number(formData.get('id'));

		if (!Number.isInteger(id) || id <= 0) {
			return fail(400, {
				success: false,
				message: 'ID tugas tidak valid'
			});
		}

		if (!(await getTaskById(id, locals.user.id))) {
			return fail(404, {
				success: false,
				message: 'Tugas tidak ditemukan'
			});
		}

		const task = await toggleTaskStatus(id, locals.user.id);
		await writeAuditLog({
			userId: locals.user.id,
			action: 'toggle',
			resource: 'task',
			resourceId: id
		});
		return {
			success: true,
			message: 'Status tugas berhasil diperbarui',
			taskId: id,
			status: task.status
		};
	},
	delete: async ({ request, locals }) => {
		if (!locals.user) throw redirect(303, '/login');
		const formData = await request.formData();
		const id = Number(formData.get('id'));

		if (!Number.isInteger(id) || id <= 0) {
			return fail(400, {
				success: false,
				message: 'ID tugas tidak valid'
			});
		}

		if (!(await getTaskById(id, locals.user.id))) {
			return fail(404, {
				success: false,
				message: 'Tugas tidak ditemukan'
			});
		}

		if (!(await deleteTask(id, locals.user.id))) {
			return fail(404, {
				success: false,
				message: 'Tugas tidak ditemukan'
			});
		}
		await writeAuditLog({
			userId: locals.user.id,
			action: 'delete',
			resource: 'task',
			resourceId: id
		});
		return {
			success: true,
			message: 'Tugas berhasil dihapus',
			taskId: id
		};
	}
};
