import { z } from 'zod';

export const statusEnum = z.enum(['todo', 'in_progress', 'done']);

export const createTaskSchema = z.object({
	title: z.string().min(1).max(100),
	description: z.string().max(500).optional(),
	status: statusEnum.default('todo'),
	dueDate: z.string().datetime().optional()
});

export type CreateTaskInput = z.infer<typeof createTaskSchema>;

export const updateTaskSchema = z.object({
	title: z.string().min(1).max(100).optional(),
	description: z.string().max(500).optional(),
	status: statusEnum.optional(),
	dueDate: z.string().datetime().optional().or(z.literal(''))
});

export type UpdateTaskInput = z.infer<typeof updateTaskSchema>;
