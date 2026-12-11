<script lang="ts">
	let { form } = $props();
</script>

<svelte:head>
	<title>Masuk | Task Manager</title>
</svelte:head>

<main class="login-page">
	<form method="POST" class="login-card">
		<p class="eyebrow">Autentikasi</p>
		<h1>Masuk</h1>
		<label for="email">Email</label>
		<input id="email" name="email" type="email" autocomplete="username" required />
		<label for="password">Kata sandi</label>
		<input
			id="password"
			name="password"
			type="password"
			autocomplete="current-password"
			minlength="12"
			required
		/>
		<button type="submit">Masuk</button>
		{#if form?.message}<p role="alert">{form.message}</p>{/if}
		<p class="register-link">Belum punya akun? <a href="/register">Daftar di sini</a>.</p>
	</form>
</main>

<style>
	.login-page {
		display: grid;
		min-height: calc(100vh - 68px);
		place-items: center;
		padding: 24px;
	}

	.login-card {
		display: grid;
		width: min(380px, 100%);
		gap: 10px;
		border: 1px solid #e7eaf1;
		border-radius: 18px;
		background: white;
		padding: 28px;
		box-shadow: 0 16px 38px rgb(23 32 51 / 8%);
	}

	.login-card h1 {
		margin: 0 0 10px;
	}

	.login-card input {
		width: 100%;
		height: 44px;
		border: 1px solid #dfe4ef;
		border-radius: 10px;
		padding: 0 12px;
	}

	.login-card button {
		height: 44px;
		margin-top: 8px;
		border: 0;
		border-radius: 10px;
		background: #4f46e5;
		color: white;
		font-weight: 800;
	}

	.login-card [role='alert'] {
		margin: 4px 0 0;
		color: #be123c;
	}

	.register-link {
		margin: 4px 0 0;
		text-align: center;
	}
</style>
