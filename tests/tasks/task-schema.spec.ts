import { describe, expect, it } from 'vitest';
import {
	createTaskSchema,
	updateTaskSchema,
	taskFilterSchema
} from '../../src/lib/server/db/validate.js';

describe('Task schemas', () => {
	it('accepts a valid create payload', () => {
		const result = createTaskSchema.parse({
			title: 'Write instructions',
			description: 'Document repository conventions',
			status: 'todo',
			dueDate: '2026-12-31'
		});

		expect(result.title).toBe('Write instructions');
		expect(result.status).toBe('todo');
	});

	it('rejects an empty title', () => {
		expect(createTaskSchema.safeParse({ title: '' }).success).toBe(false);
	});

	it('rejects a title longer than 100 characters', () => {
		expect(createTaskSchema.safeParse({ title: 'a'.repeat(101) }).success).toBe(false);
	});

	it('accepts partial updates', () => {
		const result = updateTaskSchema.parse({ status: 'done' });
		expect(result.status).toBe('done');
	});

	it('rejects invalid status values', () => {
		expect(createTaskSchema.safeParse({ title: 'Test', status: 'invalid' }).success).toBe(false);
	});

	it('validates due dates', () => {
		expect(createTaskSchema.safeParse({ title: 'Test', dueDate: '2026/12/31' }).success).toBe(
			false
		);
		expect(createTaskSchema.safeParse({ title: 'Test', dueDate: '2026-12-31' }).success).toBe(true);
	});

	it('accepts task filters', () => {
		expect(taskFilterSchema.parse({ search: 'repo', status: 'todo' })).toEqual({
			search: 'repo',
			status: 'todo'
		});
	});
});
