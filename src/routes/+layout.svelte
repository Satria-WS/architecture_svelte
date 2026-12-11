<script lang="ts">
	import './layout.css';
	import Navbar from '../lib/components/shared/navbar.svelte';
	let { data, children } = $props();
</script>

<div class="app-shell">
	<Navbar user={data.user} />
	{@render children()}
</div>
