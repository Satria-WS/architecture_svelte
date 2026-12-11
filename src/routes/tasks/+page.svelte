<script lang="ts">
	import type { PageData } from './$types';
	import TaskCard from '../../lib/features/tasks/components/task-card.svelte';
	import EmptyState from '../../lib/features/tasks/components/empty-state.svelte';
	import type { Task } from '../../lib/features/tasks/types';

	let { data }: { data: PageData } = $props();
	let tasks = $derived((data.tasks ?? []) as Task[]);
</script>

<div class="page-container">
	<div class="page-heading">
		<div>
			<p class="eyebrow">Ruang kerja</p>
			<h1>Tugas Saya</h1>
			<p class="page-subtitle">Atur prioritas, tetap fokus, dan selesaikan satu per satu.</p>
		</div>
		<a href="/tasks/new" class="primary-button">
			<span aria-hidden="true">＋</span>
			Tugas baru
		</a>
	</div>

	<form class="filter-panel" method="GET">
		<label class="search-field">
			<input
				type="text"
				name="search"
				placeholder="Cari tugas..."
				value={data.search}
				aria-label="Cari tugas"
			/>
			<button type="submit" aria-label="Cari">Cari</button>
		</label>
		<select
			name="status"
			value={data.statusFilter}
			aria-label="Filter status"
			onchange={(event) => event.currentTarget.form?.requestSubmit()}
		>
			<option value="">Semua Status</option>
			<option value="todo">Todo</option>
			<option value="in_progress">In Progress</option>
			<option value="done">Done</option>
		</select>
	</form>

	<section class="stats-strip" aria-label="Ringkasan tugas">
		<p class="results-count">
			<strong>{tasks.length}</strong>
			tugas ditemukan
		</p>
		<div class="stats-items">
			<span><i class="todo-dot"></i> Todo <strong>{data.stats.todo}</strong></span>
			<span><i class="progress-dot"></i> Proses <strong>{data.stats.in_progress}</strong></span>
			<span><i class="done-dot"></i> Selesai <strong>{data.stats.done}</strong></span>
		</div>
	</section>

	{#if tasks.length === 0}
		<EmptyState search={data.search} status={data.statusFilter} />
	{:else}
		<div class="task-grid">
			{#each tasks as task (task.id)}
				<TaskCard {task} />
			{/each}
		</div>
	{/if}
</div>

<style>
	.search-field {
		position: relative;
		display: block;
	}

	.search-field input {
		padding-right: 68px;
	}

	.search-field button {
		position: absolute;
		top: 5px;
		right: 5px;
		height: 34px;
		border: 0;
		border-radius: 8px;
		background: #eef2ff;
		padding: 0 11px;
		color: #4f46e5;
		font-size: 0.78rem;
		font-weight: 800;
	}

	.page-heading {
		align-items: center;
	}

	.page-subtitle {
		margin: 8px 0 0;
		color: #70798b;
		font-size: 0.9rem;
	}

	.stats-strip {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 18px;
		margin: 4px 0 14px;
		padding: 0 2px;
	}

	.results-count {
		margin: 0;
		color: #70798b;
		font-size: 0.82rem;
	}

	.results-count strong {
		color: #172033;
		font-size: 1.05rem;
	}

	.stats-items {
		display: flex;
		flex-wrap: wrap;
		gap: 16px;
		color: #70798b;
		font-size: 0.78rem;
	}

	.stats-items span {
		display: inline-flex;
		align-items: center;
		gap: 6px;
	}

	.stats-items strong {
		color: #364152;
	}

	.stats-items i {
		width: 7px;
		height: 7px;
		border-radius: 50%;
	}

	.todo-dot {
		background: #f59e0b;
	}

	.progress-dot {
		background: #6366f1;
	}

	.done-dot {
		background: #10b981;
	}

	.task-grid {
		display: grid;
		grid-template-columns: repeat(3, minmax(0, 1fr));
		gap: 16px;
	}

	@media (max-width: 950px) {
		.task-grid {
			grid-template-columns: repeat(2, minmax(0, 1fr));
		}
	}

	@media (max-width: 620px) {
		.page-heading {
			align-items: flex-start;
		}

		.stats-strip {
			align-items: flex-start;
			flex-direction: column;
			gap: 8px;
		}

		.stats-items {
			gap: 12px;
		}

		.task-grid {
			grid-template-columns: 1fr;
		}
	}
</style>
