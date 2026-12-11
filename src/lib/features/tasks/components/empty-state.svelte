<script lang="ts">
	let { search = '', status = '' }: { search?: string; status?: string } = $props();
</script>

<div class="empty-state">
	<div class="empty-icon" aria-hidden="true">✓</div>
	<h2>Tidak ada tugas ditemukan</h2>
	<p>
		{search || status
			? 'Coba ubah kata pencarian atau filter status.'
			: 'Tambahkan tugas pertama untuk mulai mengatur pekerjaanmu.'}
	</p>
	<div class="empty-actions">
		{#if search || status}
			<a href="/tasks" class="secondary-button">Hapus filter</a>
		{/if}
		<a href="/tasks/new" class="primary-button">
			{search || status ? 'Buat tugas baru' : 'Buat tugas pertama'}
		</a>
	</div>
</div>

<style>
	.empty-state {
		display: flex;
		min-height: 300px;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		border: 1px dashed #dfe4ef;
		border-radius: 20px;
		background: rgb(255 255 255 / 72%);
		text-align: center;
		padding: 40px 24px;
	}

	.empty-icon {
		display: grid;
		width: 56px;
		height: 56px;
		place-items: center;
		margin-bottom: 16px;
		border-radius: 18px;
		background: #eef2ff;
		color: #4f46e5;
		font-size: 1.35rem;
		font-weight: 900;
	}

	.empty-state h2 {
		margin: 0 0 8px;
		color: #172033;
	}

	.empty-state p {
		max-width: 380px;
		margin: 0 0 20px;
		color: #70798b;
	}

	.empty-actions {
		display: flex;
		flex-wrap: wrap;
		justify-content: center;
		gap: 8px;
	}
</style>
