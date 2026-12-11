<script lang="ts">
	import type { Task } from '../types';
	import { goto } from '$app/navigation';

	let props = $props();

	function handleToggle(id: number) {
		fetch(`/tasks/${id}/toggle`, { method: 'POST' })
			.then((res) => res.json())
			.then((data) => location.reload());
	}

	function handleEdit(id: number) {
		goto(`/tasks/${id}`);
	}

	async function handleDelete(id: number) {
		if (!confirm('Are you sure you want to delete this task?')) return;

		try {
			await fetch(`/tasks/${id}`, { method: 'DELETE' });
			location.reload();
		} catch (err) {
			console.error('Delete failed:', err);
		}
	}

	export function enhance() {
		return {
			handleToggle,
			handleEdit,
			handleDelete
		};
	}
</script>

<div class="task-card">
	<h3><a href={`/tasks/${props.task.id}`}>{props.task.title || 'Untitled'}</a></h3>

	{#if props.task.description}
		<p>{props.task.description}</p>
	{/if}

	<div class="task-meta">
		<span class={`status status-${props.task.status}`} title={props.task.status}>
			{props.task.status?.toUpperCase() || 'TODO'}
		</span>

		{#if props.task.dueDate}
			<time datetime={props.task.dueDate}>{props.task.dueDate}</time>
		{/if}

		<span class="date" title="Created">
			Created: {new Date(props.task.createdAt).toLocaleDateString()}
		</span>
	</div>

	<div class="task-actions">
		<button type="button" onclick={() => handleToggle(props.task.id)}> 🔄 Toggle Status </button>

		<button type="button" onclick={() => handleEdit(props.task.id)}> ✏️ Edit </button>

		<button type="button" onclick={() => handleDelete(props.task.id)} class="delete">
			🗑️ Delete
		</button>
	</div>
</div>

<style>
	.task-card {
		background: white;
		border: 1px solid #e5e7eb;
		border-radius: 0.5rem;
		padding: 1rem;
		transition:
			box-shadow 0.2s ease,
			border-color 0.2s ease;
	}

	.task-card:hover {
		box-shadow: 0 4px 6px -1px rgb(0 0 0 / 0.1);
		border-color: #d1d5db;
	}

	.task-card h3 {
		margin: 0 0 0.5rem;
		word-break: break-word;
		line-height: 1.25;
	}

	.task-card > p {
		color: #6b7280;
		margin-bottom: 0.5rem;
		line-height: 1.5;
	}

	.task-meta {
		display: flex;
		gap: 1rem;
		align-items: center;
		margin-bottom: 0.5rem;
		flex-wrap: wrap;
		font-size: 0.875rem;
		color: #6b7280;
	}

	.status {
		padding: 0.25rem 0.75rem;
		border-radius: 9999px;
		font-size: 0.875rem;
		text-transform: uppercase;
		font-weight: 600;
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

	.task-actions {
		display: flex;
		gap: 0.5rem;
		flex-wrap: wrap;
	}

	.task-actions button {
		padding: 0.375rem 0.75rem;
		border-radius: 0.375rem;
		background: #f3f4f6;
		border: none;
		cursor: pointer;
		font-size: 0.875rem;
		transition: background 0.15s ease;
	}

	.task-actions button:hover {
		background: #e5e7eb;
	}

	.task-actions .delete:hover {
		background: #fee2e2;
		color: #dc2626;
	}
</style>
