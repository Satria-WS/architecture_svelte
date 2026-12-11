<script lang="ts">
	let {
		label,
		placeholder,
		type = 'text',
		required = false,
		disabled = false,
		errorMessage,
		inputProps,
		id,
		name
	}: {
		label?: string;
		placeholder?: string;
		type?: string;
		required?: boolean;
		disabled?: boolean;
		errorMessage?: string;
		inputProps?: Record<string, unknown>;
		id?: string;
		name?: string;
	} = $props();

	let value: string = $state('');
	let touched = $state(false);

	export function enhance() {
		return { value };
	}
</script>

{#if label}
	<label for={id}>{label}{required && ' *'}</label>
{/if}

<input
	{type}
	{id}
	{name}
	class="sv-input"
	{placeholder}
	bind:value
	{disabled}
	{...inputProps}
	onblur={() => (touched = true)}
/>

{#if errorMessage && (touched || required)}
	<span class="error">{errorMessage}</span>
{/if}

<style>
	.sv-input {
		width: 100%;
		padding: 0.625rem 0.75rem;
		font-size: 1rem;
		border: 1px solid #d1d5db;
		border-radius: 0.375rem;
		background: white;
		color: #1f2937;
		transition:
			border-color 0.2s ease,
			box-shadow 0.2s ease;
	}

	.sv-input:focus {
		outline: none;
		border-color: #3b82f6;
		box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
	}

	.sv-input::placeholder {
		color: #9ca3af;
	}

	.sv-input[disabled] {
		background: #f9fafb;
		color: #6b7280;
		cursor: not-allowed;
	}

	.error {
		display: block;
		margin-top: 0.375rem;
		font-size: 0.8125rem;
		color: #dc2626;
	}
</style>
