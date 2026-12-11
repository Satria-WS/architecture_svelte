<script lang="ts">
	import { enhance } from '$app/forms';
	import type { Task } from '../types';

	let { task }: { task: Task } = $props();
	let togglePending = $state(false);
	let deletePending = $state(false);
</script>

<div class="task-card">
	<div class="task-card-top">
		<span class={`status status-${task.status}`}>
			<span class="status-dot"></span>
			{task.status === 'todo' ? 'Todo' : task.status === 'in_progress' ? 'In progress' : 'Selesai'}
		</span>
		<a class="icon-link" href={`/tasks/${task.id}`} aria-label={`Edit ${task.title}`}>Edit</a>
	</div>

	<h3><a href={`/tasks/${task.id}`}>{task.title || 'Tanpa judul'}</a></h3>

	{#if task.description}
		<p class="description">{task.description}</p>
	{:else}
		<p class="description muted">Tidak ada deskripsi</p>
	{/if}

	<div class="task-meta">
		{#if task.dueDate}
			<time datetime={task.dueDate}>
				<span aria-hidden="true">◷</span>
				{task.dueDate}
			</time>
		{:else}
			<span class="no-date">Tanpa tenggat</span>
		{/if}
	</div>

	<div class="task-actions">
		<form
			method="POST"
			action="?/toggle"
			use:enhance={() => {
				togglePending = true;
				return async ({ update }) => {
					await update();
					togglePending = false;
				};
			}}
		>
			<input type="hidden" name="id" value={task.id} />
			<button type="submit" disabled={togglePending} class="toggle-button">
				{togglePending ? 'Memperbarui...' : task.status === 'done' ? 'Buka kembali' : 'Ubah status'}
			</button>
		</form>
		<form
			method="POST"
			action="?/delete"
			use:enhance={() => {
				deletePending = true;
				return async ({ update }) => {
					await update();
					deletePending = false;
				};
			}}
		>
			<input type="hidden" name="id" value={task.id} />
			<button
				type="submit"
				disabled={deletePending}
				class="delete-button"
				onclick={(event) => {
					if (!confirm('Apakah Anda yakin ingin menghapus tugas ini?')) event.preventDefault();
				}}
			>
				{deletePending ? 'Menghapus...' : 'Hapus'}
			</button>
		</form>
	</div>
</div>

<style>
	.task-card {
		display: flex;
		min-height: 238px;
		flex-direction: column;
		border: 1px solid #e7eaf1;
		border-radius: 18px;
		background: white;
		padding: 18px;
		transition:
			transform 180ms ease,
			box-shadow 180ms ease,
			border-color 180ms ease;
	}

	.task-card:hover {
		border-color: #d7dcef;
		box-shadow: 0 16px 38px rgb(23 32 51 / 8%);
		transform: translateY(-3px);
	}

	.task-card-top {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: 12px;
	}

	.task-card h3 {
		margin: 18px 0 7px;
		line-height: 1.28;
	}

	.task-card h3 a {
		color: #172033;
		font-size: 1.08rem;
		text-decoration: none;
	}

	.task-card h3 a:hover {
		color: #4f46e5;
	}

	.description {
		display: -webkit-box;
		overflow: hidden;
		margin: 0 0 18px;
		color: #697386;
		font-size: 0.88rem;
		line-height: 1.55;
		-webkit-box-orient: vertical;
		-webkit-line-clamp: 2;
		line-clamp: 2;
	}

	.description.muted,
	.no-date {
		color: #a0a7b4;
	}

	.task-meta {
		display: flex;
		align-items: center;
		margin-top: auto;
		color: #70798b;
		font-size: 0.78rem;
	}

	.status {
		display: inline-flex;
		align-items: center;
		gap: 7px;
		padding: 6px 9px;
		border-radius: 9999px;
		font-size: 0.72rem;
		font-weight: 800;
	}

	.status:focus-visible,
	.icon-link:focus-visible,
	.task-card a:focus-visible,
	.task-actions button:focus-visible {
		outline: 3px solid rgb(99 102 241 / 45%);
		outline-offset: 3px;
	}

	.status-dot {
		width: 6px;
		height: 6px;
		border-radius: 50%;
		background: currentColor;
	}

	.status-todo {
		background: #fef3c7;
		color: #92400e;
	}

	.status-in_progress {
		background: #eef2ff;
		color: #4f46e5;
	}

	.status-done {
		background: #d1fae5;
		color: #065f46;
	}

	.icon-link {
		color: #70798b;
		font-size: 0.76rem;
		font-weight: 800;
		text-decoration: none;
	}

	.icon-link:hover {
		color: #4f46e5;
	}

	.task-actions {
		display: flex;
		gap: 8px;
		margin-top: 14px;
		padding-top: 14px;
		border-top: 1px solid #f0f2f6;
	}

	.task-actions form {
		flex: 1;
	}

	.task-actions button {
		width: 100%;
		height: 38px;
		border: 0;
		border-radius: 9px;
		font-size: 0.78rem;
		font-weight: 800;
		transition:
			background 160ms ease,
			transform 160ms ease;
	}

	.task-actions button:active {
		transform: scale(0.98);
	}

	.toggle-button {
		background: #eef2ff;
		color: #4f46e5;
	}

	.toggle-button:hover {
		background: #e0e7ff;
	}

	.delete-button {
		background: #fff1f2;
		color: #be123c;
	}

	.delete-button:hover {
		background: #ffe4e6;
	}
</style>
