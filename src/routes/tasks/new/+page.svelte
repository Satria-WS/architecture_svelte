<script lang="ts">
	import { enhance } from '$app/forms';
	let { form } = $props();
	let pending = $state(false);
</script>

<h1>New Task</h1>

<form
	method="POST"
	use:enhance={() => {
		pending = true;
		return async ({ update }) => {
			await update();
			pending = false;
		};
	}}
	class="mx-auto max-w-xl space-y-4 rounded border bg-white p-4"
>
	<div>
		<label for="title" class="block font-semibold">Judul</label>
		<input id="title" name="title" required maxlength="100" class="w-full rounded border p-2" />
		{#if form?.errors?.title}<p class="text-sm text-red-600">{form.errors.title.join(', ')}</p>{/if}
	</div>
	<div>
		<label for="description" class="block font-semibold">Deskripsi</label>
		<textarea
			id="description"
			name="description"
			maxlength="500"
			rows="3"
			class="w-full rounded border p-2"></textarea>
	</div>
	<div>
		<label for="status" class="block font-semibold">Status</label>
		<select id="status" name="status" class="w-full rounded border p-2">
			<option value="todo">Todo</option>
			<option value="in_progress">In Progress</option>
			<option value="done">Done</option>
		</select>
	</div>
	<div>
		<label for="dueDate" class="block font-semibold">Tanggal jatuh tempo</label>
		<input id="dueDate" name="dueDate" type="date" class="w-full rounded border p-2" />
	</div>
	<button type="submit" disabled={pending} class="rounded bg-blue-600 px-4 py-2 text-white">
		{pending ? 'Menyimpan...' : 'Buat tugas'}
	</button>
	{#if pending}<p aria-live="polite">Menyimpan tugas...</p>{/if}
</form>

<style>
	h1 {
		margin-top: 0;
	}
</style>
