import { fail, redirect } from '@sveltejs/kit';
import type { Actions, PageServerLoad } from './$types';
import { hashPassword, createSession } from '../../lib/server/auth';
import { writeAuditLog } from '../../lib/server/audit';
import { createUser } from '../../lib/server/db/mutations';
import { registrationSchema } from '../../lib/server/db/validate';

export const load: PageServerLoad = async ({ locals }) => {
	if (locals.user) throw redirect(303, '/tasks');
	return {};
};

export const actions: Actions = {
	default: async ({ request, cookies, url }) => {
		const form = await request.formData();
		const emailValue = form.get('email');
		const passwordValue = form.get('password');
		const email = typeof emailValue === 'string' ? emailValue : '';
		const password = typeof passwordValue === 'string' ? passwordValue : '';
		const result = registrationSchema.safeParse({ email, password });

		if (!result.success) {
			return fail(400, {
				success: false,
				message: 'Periksa kembali data pendaftaran.',
				email,
				errors: result.error.flatten().fieldErrors
			});
		}

		const user = await createUser(result.data.email, await hashPassword(result.data.password));
		if (!user) {
			return fail(400, {
				success: false,
				message: 'Email tersebut sudah terdaftar.',
				email: result.data.email,
				errors: { email: ['Email tersebut sudah terdaftar.'] }
			});
		}

		const sessionId = await createSession(user.id);
		cookies.set('session', sessionId, {
			path: '/',
			httpOnly: true,
			sameSite: 'strict',
			secure: url.protocol === 'https:',
			maxAge: 7 * 24 * 60 * 60
		});
		await writeAuditLog({
			userId: user.id,
			action: 'register',
			resource: 'user',
			resourceId: user.id
		});

		throw redirect(303, '/tasks');
	}
};
