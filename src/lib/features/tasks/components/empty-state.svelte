<script lang="ts">
	let filter = $state<string>('');

	export function enhance() {
		return {
			filter
		};
	}
</script>

<div class="sv-empty-state">
	<h2>No tasks found</h2>
	<p>Try adjusting your filters or create a new task.</p>

	{#if filter}
		<span>You're searching for: "<em>{filter}</em>"</span>
	{/if}

	<a href="/tasks/new" class="cta">Create Your First Task</a>
</div>

<style>
	.sv-empty-state {
		text-align: center;
		padding: 4rem 2rem;
		color: #9ca3af;
	}

	.sv-empty-state h2 {
		margin-bottom: 0.5rem;
	}

	.cta {
		display: inline-block;
		margin-top: 1rem;
		padding: 0.75rem 1.5rem;
		background: #3b82f6;
		color: white;
		text-decoration: none;
		border-radius: 0.375rem;
	}

	.cta:hover {
		background: #2563eb;
	}
</style>
