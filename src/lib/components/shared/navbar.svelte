<script lang="ts">
	import { resolve } from '$app/paths';
</script>

<nav class="border-b bg-white shadow">
	<div class="container mx-auto flex items-center justify-between px-4 py-3">
		<a href={resolve('/')} class="text-xl font-bold text-blue-600">Task Manager</a>

		<div class="flex gap-4">
			<a href={resolve('/tasks')} class="text-gray-700 hover:text-blue-600">Tugas</a>
		</div>
	</div>
</nav>
