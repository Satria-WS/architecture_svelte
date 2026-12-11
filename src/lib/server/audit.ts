import { dbInstance } from './db';
import { auditLogs } from './db/schema';

export async function writeAuditLog(input: {
	userId: number | null;
	action: 'create' | 'update' | 'delete' | 'toggle' | 'login' | 'logout';
	resource: 'task' | 'session';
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
