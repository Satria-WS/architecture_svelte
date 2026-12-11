<script lang="ts">
	let {
		data
	}: {
		data: { task: { id: number; title: string; status: string } };
	} = $props();

	function handleToggle() {
		fetch(`/tasks/${data.task.id}/toggle`, { method: 'POST' }).then(() => location.reload());
	}
</script>

<h1>Task</h1>

<div class="task-view">
	<p class="task-title">{data.task.title}</p>
	<p class="task-status">{data.task.status}</p>
</div>

<button type="button" class="toggle-button" onclick={handleToggle}> Mark as Done </button>

<style>
	h1 {
		margin-top: 0;
	}
	.task-view {
		padding: 2rem;
		background: white;
		border-radius: 0.5rem;
		box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
		max-width: 600px;
		margin: 0 auto;
	}
	.task-title {
		font-size: 1.5rem;
		margin-bottom: 0.5rem;
	}
	.task-status {
		color: #6b7280;
		margin: 0;
	}
	.toggle-button {
		margin-top: 1.5rem;
		padding: 0.75rem 1.5rem;
		background: #10b981;
		color: white;
		border: none;
		border-radius: 0.375rem;
		cursor: pointer;
		font-weight: 600;
	}
	.toggle-button:hover {
		background: #059669;
	}
</style>
