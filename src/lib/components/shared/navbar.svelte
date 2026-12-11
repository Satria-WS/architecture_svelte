<script lang="ts">
	import { page } from '$app/state';
	import { resolve } from '$app/paths';
	let { user }: { user: { email: string } | null } = $props();
</script>

<nav class="navbar">
	<div class="navbar-inner">
		<a href={resolve('/')} class="brand" aria-label="Task Manager beranda">
			<span class="brand-mark" aria-hidden="true">T</span>
			<span>Task Manager</span>
		</a>

		<a
			href={resolve('/tasks')}
			class="nav-link"
			class:active={page.url.pathname.startsWith('/tasks')}
			aria-current={page.url.pathname.startsWith('/tasks') ? 'page' : undefined}
		>
			Tugas Saya
		</a>
		{#if user}
			<form method="POST" action="/logout">
				<button type="submit" class="nav-link">Keluar</button>
			</form>
		{/if}
	</div>
</nav>

<style>
	.navbar {
		position: sticky;
		top: 0;
		z-index: 20;
		border-bottom: 1px solid rgb(231 234 241 / 90%);
		background: rgb(255 255 255 / 88%);
		backdrop-filter: blur(16px);
	}

	.navbar-inner {
		display: flex;
		width: min(1180px, calc(100% - 32px));
		height: 68px;
		align-items: center;
		justify-content: space-between;
		margin: 0 auto;
	}

	.brand {
		display: inline-flex;
		align-items: center;
		gap: 10px;
		color: #172033;
		font-weight: 820;
		text-decoration: none;
		letter-spacing: -0.02em;
	}

	.brand-mark {
		display: grid;
		width: 36px;
		height: 36px;
		place-items: center;
		border-radius: 11px;
		background: #4f46e5;
		box-shadow: 0 8px 18px rgb(79 70 229 / 20%);
		color: white;
		font-size: 0.95rem;
	}

	.nav-link {
		color: #60697a;
		font-size: 0.9rem;
		font-weight: 750;
		text-decoration: none;
	}

	.nav-link:hover {
		color: #4f46e5;
	}

	.nav-link.active {
		color: #4f46e5;
	}

	@media (max-width: 700px) {
		.navbar-inner {
			width: calc(100% - 24px);
			height: 62px;
		}

		.nav-link {
			font-size: 0.82rem;
		}
	}
</style>
