<script lang="ts">
	import './layout.css';
	import Navbar from '../lib/components/shared/navbar.svelte';
</script>

<div class="app-shell">
	<Navbar />
	<slot />
</div>
