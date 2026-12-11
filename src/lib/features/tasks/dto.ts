import type { z } from 'zod';
import { createTaskSchema, updateTaskSchema, taskFilterSchema } from '../../server/db/validate';

/**
 * Server-side DTOs for task operations.
 *
 * These are the shapes that travel over the HTTP boundary. The client-facing
 * `Task` type in `src/lib/features/tasks/types.ts` is what the UI consumes.
 */
export type CreateTaskDto = z.infer<typeof createTaskSchema>;
export type UpdateTaskDto = z.infer<typeof updateTaskSchema>;
export type TaskFilterDto = z.infer<typeof taskFilterSchema>;
