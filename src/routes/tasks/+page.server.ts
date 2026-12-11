import { fail } from '@sveltejs/kit';
import type { Actions, PageServerLoad } from './$types';
import { getTasks, getTaskStats } from '../../lib/features/tasks/server/queries';
import { createTask } from '../../lib/features/tasks/server/mutations';
import { createTaskSchema } from '../../lib/server/db/validate';

export const load: PageServerLoad = async ({ url }) => {
	const search = url.searchParams.get('search') ?? '';
	const status = url.searchParams.get('status') as 'todo' | 'in_progress' | 'done' | null;

	return {
		tasks: await getTasks({
			search,
			status: status ?? ''
		}),
		stats: await getTaskStats(),
		search,
		statusFilter: status ?? ''
	};
};

export const actions: Actions = {
	create: async ({ request }) => {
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
			...result.data,
			description: result.data.description ?? null,
			dueDate: result.data.dueDate ?? null
		});

		return {
			success: true,
			message: 'Tugas berhasil dibuat'
		};
	}
};
