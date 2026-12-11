import { z } from 'zod';

export const registrationSchema = z.object({
	email: z
		.string()
		.trim()
		.toLowerCase()
		.email('Masukkan alamat email yang valid.')
		.max(254, 'Alamat email terlalu panjang.'),
	password: z.string().min(12, 'Kata sandi harus memiliki minimal 12 karakter.')
});

export type RegistrationInput = z.infer<typeof registrationSchema>;

/**
 * Zod schema for task creation validation.
 *
 * The `dueDate` refinement is what actually enforces the `YYYY-MM-DD` format:
 * the raw string is parsed as a date and re-rendered, so a value like
 * `"2024-13-01"` or `"32-02-30"` is rejected rather than accepted.
 */
export const createTaskSchema = z
	.object({
		title: z.string().min(1, 'Title is required').max(100, 'Title cannot exceed 100 characters'),
		description: z.string().max(500, 'Description cannot exceed 500 characters').optional(),
		status: z.enum(['todo', 'in_progress', 'done']).optional().default('todo'),
		dueDate: z
			.string()
			.optional()
			.refine((val) => !val || /^\d{4}-\d{2}-\d{2}$/.test(val), {
				message: 'Due date must be in YYYY-MM-DD format'
			})
			.transform((val) => (val ? new Date(val).toISOString().slice(0, 10) : null))
			.optional()
			.or(z.literal(''))
	})
	.refine(
		(data) => {
			if (data.dueDate && data.dueDate !== new Date(data.dueDate).toISOString().slice(0, 10)) {
				return false;
			}
			return true;
		},
		{
			message: 'Invalid status or date format'
		}
	);

export type CreateTaskInput = z.infer<typeof createTaskSchema>;

/**
 * Zod schema for updating an existing task.
 *
 * Every field is optional so the payload is a `Partial<CreateTaskInput>`.
 * A missing field means "leave this column untouched".
 */
export const updateTaskSchema = z.object({
	id: z.number().int().min(1, 'Invalid task ID').optional(),
	title: z
		.string()
		.min(1, 'Title is required')
		.max(100, 'Title cannot exceed 100 characters')
		.optional(),
	description: z.string().max(500, 'Description cannot exceed 500 characters').optional(),
	status: z.enum(['todo', 'in_progress', 'done']).optional(),
	dueDate: z
		.string()
		.regex(/^\d{4}-\d{2}-\d{2}$/, 'Due date must be in YYYY-MM-DD format')
		.optional()
		.or(z.literal(''))
});

export type UpdateTaskInput = z.infer<typeof updateTaskSchema>;

/**
 * Zod schema for filtering the task list by title/description text and status.
 */
export const taskFilterSchema = z.object({
	search: z.string().optional().or(z.literal('')),
	status: z.enum(['todo', 'in_progress', 'done']).optional()
});

export type TaskFilterInput = z.infer<typeof taskFilterSchema>;

/**
 * Zod schema for the task form (create + edit).
 *
 * The form keeps the same shape as `CreateTaskInput` so the two paths stay
 * consistent, but every field is optional because the form is rendered before
 * the server has confirmed the task exists.
 */
export const taskFormSchema = z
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
			.optional()
			.refine((val) => !val || /^\d{4}-\d{2}-\d{2}$/.test(val), {
				message: 'Due date must be in YYYY-MM-DD format'
			})
			.transform((val) => (val ? new Date(val).toISOString().slice(0, 10) : null))
			.optional()
			.or(z.literal(''))
	})
	.partial();

export type TaskFormInput = z.infer<typeof taskFormSchema>;
