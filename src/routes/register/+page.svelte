<script lang="ts">
	let { form } = $props();
	let emailError = $derived(form?.errors?.email?.[0]);
	let passwordError = $derived(
		form?.errors && 'password' in form.errors ? form.errors.password?.[0] : undefined
	);
</script>

<svelte:head>
	<title>Daftar | Task Manager</title>
</svelte:head>

<main class="register-page">
	<form method="POST" class="register-card">
		<p class="eyebrow">Autentikasi</p>
		<h1>Buat akun</h1>
		<label for="email">Email</label>
		<input
			id="email"
			name="email"
			type="email"
			autocomplete="email"
			maxlength="254"
			value={form?.email ?? ''}
			aria-invalid={emailError ? 'true' : undefined}
			aria-describedby={emailError ? 'email-error' : undefined}
			required
		/>
		{#if emailError}
			<p class="field-error" id="email-error">{emailError}</p>
		{/if}
		<label for="password">Kata sandi</label>
		<input
			id="password"
			name="password"
			type="password"
			autocomplete="new-password"
			minlength="12"
			aria-invalid={passwordError ? 'true' : undefined}
			aria-describedby={passwordError ? 'password-error' : undefined}
			required
		/>
		{#if passwordError}
			<p class="field-error" id="password-error">{passwordError}</p>
		{/if}
		<p class="password-hint">Gunakan minimal 12 karakter.</p>
		<button type="submit">Daftar</button>
		{#if form?.message}<p role="alert">{form.message}</p>{/if}
		<p class="login-link">Sudah punya akun? <a href="/login">Masuk</a>.</p>
	</form>
</main>

<style>
	.register-page {
		display: grid;
		min-height: calc(100vh - 68px);
		place-items: center;
		padding: 24px;
	}

	.register-card {
		display: grid;
		width: min(380px, 100%);
		gap: 10px;
		border: 1px solid #e7eaf1;
		border-radius: 18px;
		background: white;
		padding: 28px;
		box-shadow: 0 16px 38px rgb(23 32 51 / 8%);
	}

	.register-card h1 {
		margin: 0 0 10px;
	}

	.register-card input {
		width: 100%;
		height: 44px;
		border: 1px solid #dfe4ef;
		border-radius: 10px;
		padding: 0 12px;
	}

	.password-hint {
		margin: -6px 0 0;
		color: #596579;
		font-size: 0.875rem;
	}

	.register-card button {
		height: 44px;
		margin-top: 8px;
		border: 0;
		border-radius: 10px;
		background: #4f46e5;
		color: white;
		font-weight: 800;
	}

	.register-card [role='alert'] {
		margin: 4px 0 0;
		color: #be123c;
	}

	.field-error {
		margin: -6px 0 0;
		color: #be123c;
		font-size: 0.875rem;
	}

	.login-link {
		margin: 4px 0 0;
		text-align: center;
	}
</style>
