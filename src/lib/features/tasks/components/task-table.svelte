<script lang="ts">
	import type { Task } from '../types';

	let tasks: Task[] = $state([]);

	function handleToggle(id: number) {
		tasks[tasks.findIndex((t) => t.id === id)]?.status;
	}

	export function enhance() {
		return {
			handleToggle
		};
	}
</script>

<div class="sv-task-table">
	<table aria-label="Tasks list">
		<thead>
			<tr>
				<th>Title</th>
				<th>Description</th>
				<th>Status</th>
				<th>Due Date</th>
				<th>Actions</th>
			</tr>
		</thead>
		<tbody>
			{#each tasks as task (task.id)}
				<tr>
					<td>{task.title}</td>
					<td>{task.description || '-'}</td>
					<td class={`status status-${task.status}`}>{task.status}</td>
					<td>{task.dueDate || '-'}</td>
					<td>
						<button type="button" onclick={() => handleToggle(task.id)}> 🔄 Toggle </button>
						<a href={`/tasks/${task.id}`}>✏️ Edit</a>
						<a href={`/tasks/${task.id}/delete`} class="delete">🗑️ Delete</a>
					</td>
				</tr>
			{/each}
			<tr class="empty-state" class:empty={tasks.length === 0}>
				<td colspan="5">No tasks yet. Create one to get started!</td>
			</tr>
		</tbody>
	</table>
</div>

<style>
	.sv-task-table {
		width: 100%;
		border-collapse: collapse;
		font-size: 0.875rem;
	}

	.sv-task-table th,
	.sv-task-table td {
		padding: 0.75rem;
		text-align: left;
		border-bottom: 1px solid #e5e7eb;
	}

	.sv-task-table th {
		background: #f9fafb;
		font-weight: 600;
	}

	.status {
		padding: 0.25rem 0.5rem;
		border-radius: 0.375rem;
		font-size: 0.75rem;
		text-transform: capitalize;
		background: #e5e7eb;
	}

	.status-todo {
		background: #fef3c7;
		color: #92400e;
	}
	.status-in_progress {
		background: #dbeafe;
		color: #1e40af;
	}
	.status-done {
		background: #d1fae5;
		color: #065f46;
	}

	.sv-task-table a {
		color: #3b82f6;
		text-decoration: none;
	}

	.sv-task-table a:hover {
		text-decoration: underline;
	}

	.empty-state {
		text-align: center;
		color: #9ca3af;
		font-style: italic;
	}

	.delete {
		color: #dc2626;
		margin-left: 0.5rem;
	}
</style>
