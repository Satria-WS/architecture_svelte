<div class="page-container">
	<section class="welcome-card">
		<div>
			<p class="eyebrow">Task Manager</p>
			<h1>Ruang kerja untuk tugas harianmu.</h1>
			<p class="welcome-copy">Lihat prioritas, atur tenggat, dan lanjutkan pekerjaanmu.</p>
			<div class="welcome-actions">
				<a href="/tasks" class="primary-button">Buka Tugas Saya</a>
				<a href="/tasks/new" class="secondary-button">＋ Buat tugas</a>
			</div>
		</div>
	</section>
</div>

<style>
	.welcome-card {
		max-width: 860px;
		margin: 34px auto 0;
		border: 1px solid #e7eaf1;
		border-radius: 22px;
		background: white;
		padding: clamp(28px, 6vw, 56px);
		box-shadow: 0 18px 50px rgb(23 32 51 / 6%);
	}

	.welcome-card h1 {
		max-width: 600px;
		margin: 0;
		color: #172033;
		font-size: clamp(2rem, 5vw, 3.5rem);
		line-height: 1.05;
		letter-spacing: -0.05em;
	}

	.welcome-copy {
		max-width: 480px;
		margin: 16px 0 24px;
		color: #697386;
		font-size: 0.98rem;
		line-height: 1.7;
	}

	.welcome-actions {
		display: flex;
		flex-wrap: wrap;
		gap: 10px;
	}

	@media (max-width: 700px) {
		.welcome-card {
			margin-top: 12px;
			padding: 26px 20px;
		}
	}
</style>
