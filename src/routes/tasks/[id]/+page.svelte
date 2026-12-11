<script lang="ts">
	import { enhance } from '$app/forms';

	let { data, form } = $props();
	let updatePending = $state(false);
	let deletePending = $state(false);
</script>

<div class="container mx-auto p-4">
	<div class="mx-auto max-w-2xl">
		<h1 class="mb-6 text-2xl font-bold">{data.task.title}</h1>

		<div class="mb-6 rounded border bg-gray-50 p-4">
			<p class="whitespace-pre-wrap text-gray-700">
				{data.task.description || 'Tidak ada deskripsi'}
			</p>

			<div class="mt-4 flex items-center gap-2">
				<span
					class={`rounded px-3 py-1 text-sm ${
						data.task.status === 'done'
							? 'bg-green-100 text-green-800'
							: data.task.status === 'in_progress'
								? 'bg-yellow-100 text-yellow-800'
								: 'bg-gray-100 text-gray-800'
					}`}
				>
					{data.task.status.replace('_', ' ')}
				</span>

				{#if data.task.dueDate}
					<span class="text-sm text-gray-500">Jatuh tempo: {data.task.dueDate}</span>
				{/if}
			</div>
		</div>

		<form
			method="POST"
			action="?/update"
			use:enhance={() => {
				updatePending = true;
				return async ({ update }) => {
					await update();
					updatePending = false;
				};
			}}
			class="space-y-4"
		>
			<label for="title" class="block font-semibold">Judul</label>
			<input
				id="title"
				name="title"
				value={data.task.title}
				required
				maxlength="100"
				class="w-full rounded border p-2"
			/>
			<label for="description" class="block font-semibold">Deskripsi</label>
			<textarea
				id="description"
				name="description"
				maxlength="500"
				rows="3"
				class="w-full rounded border p-2">{data.task.description ?? ''}</textarea
			>
			<label for="status" class="block font-semibold">Status</label>
			<select id="status" name="status" class="w-full rounded border p-2">
				<option value="todo" selected={data.task.status === 'todo'}>Todo</option>
				<option value="in_progress" selected={data.task.status === 'in_progress'}>
					In Progress
				</option>
				<option value="done" selected={data.task.status === 'done'}>Done</option>
			</select>
			<label for="dueDate" class="block font-semibold">Tanggal jatuh tempo</label>
			<input
				id="dueDate"
				name="dueDate"
				type="date"
				value={data.task.dueDate ?? ''}
				class="w-full rounded border p-2"
			/>
			<button
				type="submit"
				disabled={updatePending}
				class="rounded bg-blue-600 px-4 py-2 text-white"
			>
				{updatePending ? 'Memperbarui...' : 'Perbarui tugas'}
			</button>
		</form>

		{#if form?.success}<p aria-live="polite" class="mt-4 text-green-700">{form.message}</p>{/if}
		{#if form?.errors}<p class="mt-4 text-red-600">Periksa kembali data tugas.</p>{/if}

		<form
			method="POST"
			action="?/delete"
			use:enhance={() => {
				deletePending = true;
				return async ({ update }) => {
					await update();
					deletePending = false;
				};
			}}
			class="mt-4"
		>
			<button
				type="submit"
				disabled={deletePending}
				onclick={(event) => {
					if (!confirm('Apakah Anda yakin ingin menghapus tugas ini?')) event.preventDefault();
				}}
				class="rounded bg-red-500 px-4 py-2 text-white hover:bg-red-600"
			>
				{deletePending ? 'Menghapus...' : 'Hapus Tugas'}
			</button>
		</form>
	</div>
</div>
