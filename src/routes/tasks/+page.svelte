<script lang="ts">
	import type { PageData } from './$types';
	import TaskCard from '../../lib/features/tasks/components/task-card.svelte';
	import EmptyState from '../../lib/features/tasks/components/empty-state.svelte';
	import type { Task } from '../../lib/features/tasks/types';

	let { data }: { data: PageData } = $props();
	let tasks = $derived((data.tasks ?? []) as Task[]);

	function handleToggle(id: number, status: string) {
		// Redirect to toggle action
		window.location.href = `/tasks/${id}?status=${status}`;
	}

	function handleDelete(id: number) {
		if (confirm('Apakah Anda yakin ingin menghapus tugas ini?')) {
			window.location.href = `/tasks/${id}/delete`;
		}
	}
</script>

<div class="container mx-auto p-4">
	<div class="mb-6 flex items-center justify-between">
		<h1 class="text-2xl font-bold">Tugas Saya</h1>

		<div class="flex gap-4">
			<input
				type="text"
				placeholder="Cari tugas..."
				bind:value={data.search}
				oninput={() => {
					const url = new URL(window.location.href);
					url.searchParams.set('search', data.search);
					window.location.href = url.toString();
				}}
				class="rounded border px-3 py-2"
			/>

			<select
				bind:value={data.statusFilter}
				onchange={(e) => (window.location.search = `?status=${e.currentTarget.value}`)}
				class="rounded border px-3 py-2"
			>
				<option value="">Semua Status</option>
				<option value="todo">Todo</option>
				<option value="in_progress">In Progress</option>
				<option value="done">Done</option>
			</select>
		</div>
	</div>

	{#if tasks.length === 0}
		<EmptyState />
	{:else}
		<div class="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
			{#each tasks as task}
				<TaskCard {task} />
			{/each}
		</div>
	{/if}

	<div class="mt-8 rounded bg-gray-50 p-4">
		<h2 class="mb-2 font-semibold">Statistik</h2>
		<p>Todo: {data.stats.todo}</p>
		<p>In Progress: {data.stats.in_progress}</p>
		<p>Done: {data.stats.done}</p>
	</div>
</div>
