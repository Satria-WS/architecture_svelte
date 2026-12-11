import { redirect } from '@sveltejs/kit';
import type { Actions } from './$types';
import { invalidateSession } from '../../lib/server/auth';
import { writeAuditLog } from '../../lib/server/audit';

export const actions: Actions = {
	default: async ({ cookies, locals }) => {
		const session = cookies.get('session');
		await invalidateSession(session);
		cookies.delete('session', { path: '/' });
		if (locals.user) {
			await writeAuditLog({ userId: locals.user.id, action: 'logout', resource: 'session' });
		}
		throw redirect(303, '/login');
	}
};
