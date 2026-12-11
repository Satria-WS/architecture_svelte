import { z } from 'zod';

// Task DTO for creating new tasks
export const CreateTaskDto = z.object({
	title: z.string().min(1, 'Title is required').max(100, 'Title cannot exceed 100 characters'),
	description: z.string().optional(),
	status: z.enum(['todo', 'in_progress', 'done']).default('todo'),
	dueDate: z
		.string()
		.optional()
		.refine((val) => !val || /^[\d-]{10}$/.test(val), {
			message: 'Due date must be in YYYY-MM-DD format'
		})
});

// Task DTO for updating existing tasks
export const UpdateTaskDto = z
	.object({
		title: z
			.string()
			.min(1, 'Title is required')
			.max(100, 'Title cannot exceed 100 characters')
			.optional(),
		description: z.string().max(500, 'Description cannot exceed 500 characters').optional(),
		status: z.enum(['todo', 'in_progress', 'done']).optional(),
		dueDate: z
			.string()
			.refine((val) => !val || /^[\d-]{10}$/.test(val), {
				message: 'Due date must be in YYYY-MM-DD format'
			})
			.optional()
	})
	.partial();

// Zod schema for task form creation
export const createTaskSchema = CreateTaskDto.refine(
	(data) => {
		if (data.status && !['todo', 'in_progress', 'done'].includes(data.status)) {
			return false;
		}
		if (
			data.dueDate &&
			data.dueDate !== '' &&
			new Date(data.dueDate).toISOString().split('T')[0] !== data.dueDate
		) {
			return false;
		}
		return true;
	},
	{ message: 'Invalid status or date format' }
);

// Zod schema for task form update
export const updateTaskSchema = UpdateTaskDto.refine(
	(data) => {
		if (data.status && !['todo', 'in_progress', 'done'].includes(data.status)) {
			return false;
		}
		if (
			data.dueDate &&
			data.dueDate !== '' &&
			new Date(data.dueDate).toISOString().split('T')[0] !== data.dueDate
		) {
			return false;
		}
		return true;
	},
	{ message: 'Invalid status or date format' }
);
