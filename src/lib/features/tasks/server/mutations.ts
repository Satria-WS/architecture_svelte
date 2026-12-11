import {
	createTask as _createTask,
	updateTask as _updateTask,
	deleteTask as _deleteTask,
	getTaskById as _getTaskById,
	toggleTaskStatus as _toggleTaskStatus
} from '../../../server/db/mutations';
import type { NewTask } from '../../../server/db/schema';

// Create a new task - wrapper for input validation and transformation
export async function createTask(data: {
	ownerId: number;
	title: string;
	description: string | null;
	status: string;
	dueDate: string | null;
}) {
	return _createTask({
		ownerId: data.ownerId,
		title: data.title,
		description: data.description,
		status: data.status,
		dueDate: data.dueDate,
		updatedAt: new Date()
	} as NewTask);
}

// Update a task - wrapper for input validation and transformation
export async function updateTask(
	id: number,
	ownerId: number,
	data: { title?: string; description?: string | null; status?: string; dueDate?: string | null }
) {
	return _updateTask(id, ownerId, {
		title: data.title,
		description: data.description,
		status: data.status,
		dueDate: data.dueDate,
		updatedAt: new Date()
	} as Partial<NewTask>);
}

// Delete a task
export async function deleteTask(id: number, ownerId: number) {
	return _deleteTask(id, ownerId);
}

// Get a task by ID
export async function getTaskById(id: number, ownerId: number) {
	return _getTaskById(id, ownerId);
}

// Toggle task status (cycle through todo → in_progress → done → todo)
export async function toggleTaskStatus(id: number, ownerId: number) {
	return _toggleTaskStatus(id, ownerId);
}
