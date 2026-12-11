<script lang="ts">
	import { enhance } from '$app/forms';
	import { untrack } from 'svelte';

	let { data, form } = $props();
	let updatePending = $state(false);
	let deletePending = $state(false);
	let title = $state(untrack(() => data.task.title));
	let description = $state(untrack(() => data.task.description ?? ''));
	let status = $state(untrack(() => data.task.status));
</script>

<div class="page-container">
	<div class="page-heading">
		<div>
			<p class="eyebrow">Detail tugas</p>
			<h1>{data.task.title}</h1>
		</div>
		<a href="/tasks" class="secondary-button">Kembali</a>
	</div>

	<div class="detail-layout">
		<div class="form-card">
			<form
				method="POST"
				action="?/update"
				use:enhance={() => {
					updatePending = true;
					return async ({ update }) => {
						await update();
						updatePending = false;
					};
				}}
			>
				<div class="edit-summary">
					<div
						class="edit-status"
						class:progress={status === 'in_progress'}
						class:done={status === 'done'}
					>
						<span></span>
						{status === 'todo' ? 'Todo' : status === 'in_progress' ? 'In progress' : 'Selesai'}
					</div>
					<div class="edit-progress" aria-label="Kemajuan perubahan">
						<span class:filled={title.trim().length > 0}></span>
						<span class:filled={true}></span>
						<span class:filled={description.trim().length > 0}></span>
					</div>
				</div>

				<div class="form-grid">
					<div class="form-field full">
						<div class="label-row">
							<label for="title">Judul tugas</label>
							<span class:limit={title.length >= 90}>{title.length}/100</span>
						</div>
						<input
							id="title"
							name="title"
							bind:value={title}
							required
							maxlength="100"
							autocomplete="off"
						/>
					</div>
					<div class="form-field full">
						<div class="label-row">
							<label for="description">Deskripsi</label>
							<span class:limit={description.length >= 450}>{description.length}/500</span>
						</div>
						<textarea
							id="description"
							name="description"
							bind:value={description}
							maxlength="500"
							rows="5"></textarea>
					</div>

					<fieldset class="status-field full">
						<legend>Status tugas</legend>
						<div class="status-options">
							<label class:checked={status === 'todo'}>
								<input type="radio" name="status" value="todo" bind:group={status} />
								<span class="option-dot todo"></span>
								<span><strong>Todo</strong><small>Belum dimulai</small></span>
								<span class="option-check">✓</span>
							</label>
							<label class:checked={status === 'in_progress'}>
								<input type="radio" name="status" value="in_progress" bind:group={status} />
								<span class="option-dot progress"></span>
								<span><strong>In progress</strong><small>Sedang dikerjakan</small></span>
								<span class="option-check">✓</span>
							</label>
							<label class:checked={status === 'done'}>
								<input type="radio" name="status" value="done" bind:group={status} />
								<span class="option-dot done"></span>
								<span><strong>Selesai</strong><small>Sudah tuntas</small></span>
								<span class="option-check">✓</span>
							</label>
						</div>
					</fieldset>

					<div class="form-field full">
						<label for="dueDate">Tanggal jatuh tempo</label>
						<div class="date-field">
							<span aria-hidden="true">◷</span>
							<input id="dueDate" name="dueDate" type="date" value={data.task.dueDate ?? ''} />
						</div>
					</div>
				</div>

				<div class="form-actions">
					<a href="/tasks" class="secondary-button">Batal</a>
					<button
						type="submit"
						disabled={updatePending}
						class:loading={updatePending}
						class="primary-button submit-button"
					>
						<span class="button-spinner" aria-hidden="true"></span>
						<span>{updatePending ? 'Memperbarui...' : 'Simpan perubahan'}</span>
						<span class="button-arrow" aria-hidden="true">→</span>
					</button>
				</div>
			</form>

			{#if form?.success}<p aria-live="polite" class="success-message">{form.message}</p>{/if}
			{#if form && 'errors' in form && form.errors}<p class="form-error">
					Periksa kembali data tugas.
				</p>{/if}
		</div>

		<aside class="delete-card">
			<p class="eyebrow">Zona berbahaya</p>
			<h2>Hapus tugas</h2>
			<p>Tindakan ini tidak dapat dibatalkan.</p>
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
				<button
					type="submit"
					disabled={deletePending}
					onclick={(event) => {
						if (!confirm('Apakah Anda yakin ingin menghapus tugas ini?')) event.preventDefault();
					}}
					class="danger-button"
				>
					{deletePending ? 'Menghapus...' : 'Hapus Tugas'}
				</button>
			</form>
		</aside>
	</div>
</div>

<style>
	.detail-layout {
		display: grid;
		grid-template-columns: minmax(0, 760px) 260px;
		justify-content: center;
		align-items: start;
		gap: 18px;
	}

	.detail-layout .form-card {
		margin: 0;
	}

	.delete-card {
		border: 1px solid #ffe4e6;
		border-radius: 18px;
		background: #fffafa;
		padding: 20px;
	}

	.delete-card h2 {
		margin: 0 0 8px;
		color: #172033;
		font-size: 1.1rem;
	}

	.delete-card p:not(.eyebrow) {
		margin: 0 0 16px;
		color: #70798b;
		font-size: 0.86rem;
	}

	.delete-card .danger-button {
		width: 100%;
	}

	.edit-summary {
		display: flex;
		align-items: center;
		justify-content: space-between;
		margin: -4px 0 22px;
		padding-bottom: 18px;
		border-bottom: 1px solid #f0f2f6;
	}

	.edit-status {
		display: inline-flex;
		align-items: center;
		gap: 7px;
		border-radius: 99px;
		background: #fef3c7;
		padding: 7px 10px;
		color: #92400e;
		font-size: 0.72rem;
		font-weight: 800;
	}

	.edit-status span {
		width: 7px;
		height: 7px;
		border-radius: 50%;
		background: currentColor;
	}

	.edit-status.progress {
		background: #eef2ff;
		color: #4f46e5;
	}

	.edit-status.done {
		background: #d1fae5;
		color: #047857;
	}

	.edit-progress {
		display: grid;
		grid-template-columns: repeat(3, 28px);
		gap: 5px;
	}

	.edit-progress span {
		height: 4px;
		border-radius: 99px;
		background: #edf0f5;
	}

	.edit-progress span.filled {
		background: #818cf8;
	}

	.label-row {
		display: flex;
		align-items: center;
		justify-content: space-between;
	}

	.label-row > span {
		color: #a0a7b4;
		font-size: 0.72rem;
	}

	.label-row > span.limit {
		color: #d97706;
		font-weight: 800;
	}

	.status-field {
		min-width: 0;
		margin: 0;
		border: 0;
		padding: 0;
	}

	.status-field legend {
		margin-bottom: 8px;
		color: #364152;
		font-size: 0.875rem;
		font-weight: 760;
	}

	.status-options {
		display: grid;
		grid-template-columns: repeat(3, minmax(0, 1fr));
		gap: 8px;
	}

	.status-options label {
		position: relative;
		display: grid;
		grid-template-columns: 10px 1fr 18px;
		align-items: center;
		gap: 8px;
		min-height: 72px;
		border: 1px solid #dfe4ef;
		border-radius: 12px;
		background: white;
		padding: 10px;
		cursor: pointer;
		transition:
			border-color 160ms ease,
			background 160ms ease,
			transform 160ms ease,
			box-shadow 160ms ease;
	}

	.status-options label:hover {
		border-color: #bfc7db;
		transform: translateY(-1px);
	}

	.status-options label:focus-within {
		outline: 3px solid rgb(99 102 241 / 45%);
		outline-offset: 3px;
	}

	.status-options label.checked {
		border-color: #818cf8;
		background: #f8f9ff;
		box-shadow: 0 0 0 3px rgb(99 102 241 / 8%);
	}

	.status-options input {
		position: absolute;
		opacity: 0;
		pointer-events: none;
	}

	.status-options label > span:nth-child(3) {
		display: grid;
		gap: 2px;
	}

	.status-options strong {
		color: #364152;
		font-size: 0.76rem;
	}

	.status-options small {
		color: #9aa2af;
		font-size: 0.66rem;
	}

	.option-dot {
		width: 9px;
		height: 9px;
		border-radius: 50%;
	}

	.option-dot.todo {
		background: #f59e0b;
	}

	.option-dot.progress {
		background: #6366f1;
	}

	.option-dot.done {
		background: #10b981;
	}

	.option-check {
		display: grid;
		width: 18px;
		height: 18px;
		place-items: center;
		border: 1px solid #dfe4ef;
		border-radius: 50%;
		color: transparent;
		font-size: 0.65rem;
	}

	.checked .option-check {
		border-color: #6366f1;
		background: #6366f1;
		color: white;
	}

	.date-field {
		position: relative;
	}

	.date-field > span {
		position: absolute;
		top: 50%;
		left: 13px;
		z-index: 1;
		color: #818cf8;
		transform: translateY(-50%);
	}

	.date-field input {
		padding-left: 38px;
	}

	.submit-button {
		position: relative;
		min-width: 172px;
		overflow: hidden;
	}

	.submit-button:active,
	.primary-button:active {
		box-shadow: 0 4px 10px rgb(79 70 229 / 18%);
		transform: translateY(1px) scale(0.98);
	}

	.button-arrow {
		transition: transform 160ms ease;
	}

	.submit-button:hover .button-arrow {
		transform: translateX(3px);
	}

	.button-spinner {
		display: none;
		width: 16px;
		height: 16px;
		border: 2px solid rgb(255 255 255 / 45%);
		border-top-color: white;
		border-radius: 50%;
		animation: spin 700ms linear infinite;
	}

	.submit-button.loading .button-spinner {
		display: block;
	}

	.submit-button.loading .button-arrow {
		display: none;
	}

	@keyframes spin {
		to {
			transform: rotate(360deg);
		}
	}

	@media (max-width: 850px) {
		.detail-layout {
			grid-template-columns: 1fr;
		}

		.delete-card {
			max-width: none;
		}
	}

	@media (max-width: 620px) {
		.status-options {
			grid-template-columns: 1fr;
		}

		.status-options label {
			min-height: 58px;
		}
	}
</style>
