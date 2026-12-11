import tailwindcss from '@tailwindcss/vite';
import { defineConfig } from 'vitest/config';
import adapter from '@sveltejs/adapter-node';
import { sveltekit } from '@sveltejs/kit/vite';

export default defineConfig({
	plugins: [
		tailwindcss(),
		sveltekit({
			// Svelte 5 uses runes by default - explicit flag removed
			adapter: adapter()
		})
	],
	test: {
		expect: { requireAssertions: true }
	}
});
