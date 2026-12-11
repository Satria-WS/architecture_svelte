<script lang="ts">
	import { goto } from '$app/navigation';
	import { createTask, updateTask, deleteTask, toggleTaskStatus } from '../server/mutations';

	let props = $props();

	// State variables
	let data = $state<Record<string, any>>({});
	let errors = $state<Record<string, string[]>>({});
	let isLoading = $state(false);
	let message = $state('');

	function resetForm() {
		data = {};
		errors = {};
		message = '';
	}

	async function handleSubmit(event: SubmitEvent) {
		event.preventDefault();
		isLoading = true;
		message = '';

		try {
			if (props.mode === 'create') {
				await createTask({
					title: data.title,
					description: data.description,
					status: data.status || 'todo',
					dueDate: data.dueDate
				});
				message = 'Task created successfully!';
			} else if (props.mode === 'edit') {
				await updateTask(props.id, {
					title: data.title,
					description: data.description,
					status: data.status,
					dueDate: data.dueDate
				});
				message = 'Task updated successfully!';
			}

			if (message) goto('/tasks');
		} catch (err: any) {
			console.error(err);
			errors.form = ['An error occurred'];
		} finally {
			isLoading = false;
		}
	}

	function handleToggle() {
		toggleTaskStatus(props.id).then(() => goto('/tasks'));
	}

	function handleDelete() {
		deleteTask(props.id).then(() => goto('/tasks'));
	}

	export function enhance() {
		return {
			submit: handleSubmit,
			message,
			errors,
			data,
			isLoading
		};
	}
</script>

<div class="task-form-container">
	<h2>
		{props.mode === 'create'
			? 'Create New Task'
			: props.mode === 'edit'
				? 'Edit Task'
				: 'Task Actions'}
	</h2>

	{#if message && !isLoading}
		<div class="message success">{message}</div>
	{/if}

	{#if props.mode === 'create' || props.mode === 'edit'}
		<form method={props.mode}>
			<label for="title">Title <span class="required">*</span></label>
			<input
				id="title"
				type="text"
				name="title"
				bind:value={data.title}
				minlength="1"
				maxlength="100"
				placeholder="Enter task title"
				required
				disabled={isLoading}
			/>
			{#if errors.title}
				<span class="error-text">{errors.title.join(', ')}</span>
			{/if}

			<label for="description">Description</label>
			<textarea
				id="description"
				name="description"
				bind:value={data.description}
				rows="3"
				placeholder="Enter task description (optional)"
				disabled={isLoading}></textarea>

			<label for="status">Status</label>
			<select id="status" name="status" bind:value={data.status} disabled={isLoading}>
				<option value="todo">Todo</option>
				<option value="in_progress">In Progress</option>
				<option value="done">Done</option>
			</select>
			{#if errors.status}
				<span class="error-text">{errors.status.join(', ')}</span>
			{/if}

			<label for="dueDate">Due Date</label>
			<input
				id="dueDate"
				type="date"
				name="dueDate"
				bind:value={data.dueDate}
				disabled={isLoading}
			/>
			{#if errors.dueDate}
				<span class="error-text">{errors.dueDate.join(', ')}</span>
			{/if}

			<button type="submit" disabled={isLoading}>
				{isLoading ? 'Saving...' : props.mode === 'create' ? 'Create Task' : 'Update Task'}
			</button>

			<a href="/tasks" class="cancel-link">Cancel</a>
		</form>
	{:else if props.mode === 'toggle'}
		<div class="action-button toggle-btn">
			<button type="button" onclick={handleToggle} disabled={isLoading}>
				{isLoading ? 'Changing...' : 'Mark as Done'}
			</button>
		</div>
	{:else if props.mode === 'delete'}
		<div class="action-button delete-btn"></div>
	{/if}

	<style>
		.task-form-container {
			max-width: 600px;
			padding: 1.5rem;
			background: #f9fafb;
			border-radius: 0.5rem;
		}

		.task-form-container h2 {
			margin-top: 0;
			color: #1f2937;
		}

		.required {
			color: #dc2626;
			font-weight: bold;
		}

		.message.success {
			padding: 0.75rem;
			margin-bottom: 1rem;
			border-radius: 0.375rem;
			color: #065f46;
			background: #d1fae5;
			border: 1px solid #a7f3d0;
		}

		.error-text {
			color: #dc2626;
			font-size: 0.875rem;
			display: block;
			margin-top: -0.25rem;
		}

		.task-form-container label {
			display: block;
			margin-bottom: 0.25rem;
			font-weight: 600;
			color: #374151;
		}

		.task-form-container input,
		.task-form-container textarea,
		.task-form-container select {
			width: 100%;
			padding: 0.75rem;
			margin-bottom: 1rem;
			border: 1px solid #d1d5db;
			border-radius: 0.375rem;
			font-size: 1rem;
		}

		.task-form-container input:focus,
		.task-form-container textarea:focus,
		.task-form-container select:focus {
			outline: 2px solid #3b82f6;
			border-color: transparent;
		}

		.task-form-container button[type='submit'] {
			background: #3b82f6;
			color: white;
			padding: 0.75rem 1.5rem;
			border: none;
			border-radius: 0.375rem;
			cursor: pointer;
			font-weight: 600;
			min-width: 150px;
		}

		.task-form-container button[type='submit']:hover:not(:disabled) {
			background: #2563eb;
		}

		.task-form-container button[type='submit']:disabled {
			opacity: 0.7;
			cursor: not-allowed;
		}

		.cancel-link {
			display: inline-block;
			margin-top: 1rem;
			color: #6b7280;
			text-decoration: none;
		}

		.cancel-link:hover {
			text-decoration: underline;
		}

		.action-button {
			margin-top: 1rem;
			text-align: center;
		}

		.toggle-btn button {
			background: #10b981;
			color: white;
			padding: 0.75rem 2rem;
			border: none;
			border-radius: 0.375rem;
			cursor: pointer;
			font-weight: 600;
		}

		.toggle-btn button:hover {
			background: #059669;
		}

		.delete-btn button {
			background: #ef4444;
			color: white;
			padding: 0.75rem 2rem;
			border: none;
			border-radius: 0.375rem;
			cursor: pointer;
			font-weight: 600;
		}

		.delete-btn button:hover {
			background: #dc2626;
		}
	</style>
</div>
