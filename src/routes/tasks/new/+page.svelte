<script lang="ts">
	import { enhance } from '$app/forms';
	let { form } = $props();
	let pending = $state(false);
	let title = $state('');
	let description = $state('');
	let status = $state('todo');
</script>

<div class="page-container">
	<div class="page-heading">
		<div>
			<p class="eyebrow">Tugas baru</p>
			<h1>Buat tugas</h1>
		</div>
	</div>

	<div class="task-form-shell">
		<aside class="form-preview" aria-label="Pratinjau tugas">
			<div class="preview-glow"></div>
			<p class="preview-label">Pratinjau</p>
			<div class="preview-card">
				<div
					class="preview-status"
					class:progress={status === 'in_progress'}
					class:done={status === 'done'}
				>
					<span></span>
					{status === 'todo' ? 'Todo' : status === 'in_progress' ? 'In progress' : 'Selesai'}
				</div>
				<h2>{title || 'Judul tugas kamu'}</h2>
				<p>{description || 'Deskripsi singkat akan muncul di sini.'}</p>
				<div class="preview-line"></div>
			</div>
			<p class="preview-tip">
				<span aria-hidden="true">✦</span>
				Simpan detail sekecil mungkin agar tugas mudah dijalankan.
			</p>
		</aside>

		<form
			method="POST"
			use:enhance={() => {
				pending = true;
				return async ({ update }) => {
					await update();
					pending = false;
				};
			}}
			class="form-card"
		>
			<div class="form-progress">
				<div class:active={title.trim().length > 0}></div>
				<div class:active={status !== ''}></div>
				<div class:active={description.trim().length > 0}></div>
			</div>

			<div class="form-grid">
				<div class="form-field full">
					<div class="label-row">
						<label for="title">Judul tugas <span aria-hidden="true">*</span></label>
						<span class:limit={title.length >= 90}>{title.length}/100</span>
					</div>
					<input
						id="title"
						name="title"
						bind:value={title}
						required
						maxlength="100"
						autocomplete="off"
						placeholder="Contoh: Menyelesaikan laporan"
					/>
					{#if form?.errors?.title}<p class="field-error">{form.errors.title.join(', ')}</p>{/if}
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
						rows="5"
						placeholder="Tambahkan catatan, tujuan, atau langkah penting..."></textarea>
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
						<input id="dueDate" name="dueDate" type="date" />
					</div>
				</div>
			</div>

			<div class="form-actions">
				<a href="/tasks" class="secondary-button">Batal</a>
				<button
					type="submit"
					disabled={pending}
					class:loading={pending}
					class="primary-button submit-button"
				>
					<span class="button-spinner" aria-hidden="true"></span>
					<span>{pending ? 'Menyimpan...' : 'Buat tugas'}</span>
					<span class="button-arrow" aria-hidden="true">→</span>
				</button>
			</div>
		</form>
	</div>
</div>

<style>
	.task-form-shell {
		display: grid;
		grid-template-columns: 280px minmax(0, 680px);
		align-items: start;
		justify-content: center;
		gap: 18px;
	}

	.form-preview {
		position: relative;
		overflow: hidden;
		border: 1px solid rgb(199 210 254 / 70%);
		border-radius: 22px;
		background: linear-gradient(160deg, #eef2ff 0%, #fafaff 100%);
		padding: 22px;
	}

	.preview-glow {
		position: absolute;
		top: -70px;
		right: -70px;
		width: 180px;
		height: 180px;
		border-radius: 50%;
		background: rgb(129 140 248 / 18%);
		filter: blur(4px);
	}

	.preview-label {
		position: relative;
		margin: 0 0 12px;
		color: #6366f1;
		font-size: 0.72rem;
		font-weight: 850;
		letter-spacing: 0.14em;
		text-transform: uppercase;
	}

	.preview-card {
		position: relative;
		min-height: 190px;
		border: 1px solid #e4e7f2;
		border-radius: 16px;
		background: rgb(255 255 255 / 92%);
		padding: 16px;
		box-shadow: 0 18px 42px rgb(79 70 229 / 10%);
	}

	.preview-status {
		display: inline-flex;
		align-items: center;
		gap: 7px;
		border-radius: 99px;
		background: #fef3c7;
		padding: 5px 8px;
		color: #92400e;
		font-size: 0.68rem;
		font-weight: 800;
	}

	.preview-status span {
		width: 6px;
		height: 6px;
		border-radius: 50%;
		background: currentColor;
	}

	.preview-status.progress {
		background: #eef2ff;
		color: #4f46e5;
	}

	.preview-status.done {
		background: #d1fae5;
		color: #047857;
	}

	.preview-card h2 {
		margin: 16px 0 7px;
		overflow-wrap: anywhere;
		color: #172033;
		font-size: 1rem;
	}

	.preview-card p {
		display: -webkit-box;
		overflow: hidden;
		margin: 0;
		color: #70798b;
		font-size: 0.8rem;
		line-height: 1.55;
		-webkit-box-orient: vertical;
		-webkit-line-clamp: 3;
		line-clamp: 3;
	}

	.preview-line {
		width: 44%;
		height: 4px;
		margin-top: 18px;
		border-radius: 99px;
		background: #e0e7ff;
	}

	.preview-tip {
		position: relative;
		margin: 14px 2px 0;
		color: #70798b;
		font-size: 0.75rem;
		line-height: 1.5;
	}

	.preview-tip span {
		color: #6366f1;
	}

	.task-form-shell .form-card {
		width: 100%;
		margin: 0;
	}

	.form-progress {
		display: grid;
		grid-template-columns: repeat(3, 1fr);
		gap: 6px;
		margin: -4px 0 24px;
	}

	.form-progress div {
		height: 4px;
		border-radius: 99px;
		background: #edf0f5;
		transition: background 180ms ease;
	}

	.form-progress div.active {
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
		min-width: 150px;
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

	@media (max-width: 900px) {
		.task-form-shell {
			grid-template-columns: 1fr;
		}

		.form-preview {
			display: none;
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
