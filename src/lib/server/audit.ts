import { dbInstance } from './db';
import { auditLogs } from './db/schema';

export async function writeAuditLog(input: {
	userId: number | null;
	action: 'create' | 'update' | 'delete' | 'toggle' | 'login' | 'logout' | 'register';
	resource: 'task' | 'session' | 'user';
	resourceId?: number;
}) {
	await dbInstance
		.insert(auditLogs)
		.values({
			userId: input.userId,
			action: input.action,
			resource: input.resource,
			resourceId: input.resourceId ?? null
		})
		.execute();
}
