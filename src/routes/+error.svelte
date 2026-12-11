<script lang="ts">
	import { page } from '$app/state';

	let status = $derived(page.status);
	let message = $derived(page.error?.message ?? 'Page not found');
</script>

<div class="error-page">
	<h1>{status === 404 ? '404' : '500'}</h1>
	<p class="message">
		{message}
	</p>
	<a href="/" class="home-link">← Back to Home</a>
</div>

<style>
	.error-page {
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		min-height: 70vh;
		text-align: center;
		padding: 2rem;
	}
	h1 {
		font-size: 6rem;
		margin: 0;
	}
	.message {
		font-size: 1.5rem;
		color: #6b7280;
		margin: 1rem 0;
		max-width: 400px;
	}
	.home-link {
		margin-top: 2rem;
		color: #3b82f6;
		text-decoration: none;
		font-weight: 600;
	}
</style>
