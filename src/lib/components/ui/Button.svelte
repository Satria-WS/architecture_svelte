<script lang="ts">
	let {
		label,
		type = 'button',
		size = 'md',
		variant = 'primary',
		icon,
		disabled = false,
		onClick
	}: {
		label: string;
		type?: 'button' | 'submit' | 'reset';
		size?: 'sm' | 'md' | 'lg';
		variant?: 'primary' | 'secondary' | 'outline' | 'ghost';
		icon?: string | null;
		disabled?: boolean;
		onClick?: () => void;
	} = $props();
</script>

<button
	{type}
	class={`sv-button sv-button-${size} sv-button-${variant}`}
	{disabled}
	onclick={onClick}
>
	{#if icon}
		<span class="button-icon">{typeof icon === 'string' ? icon : icon}</span>
	{/if}
	<span class="button-label">{label}</span>
</button>

<style>
	.sv-button {
		display: inline-flex;
		align-items: center;
		gap: 0.5rem;
		padding: 0.5rem 1rem;
		font-size: 0.875rem;
		font-weight: 600;
		border: none;
		border-radius: 0.375rem;
		cursor: pointer;
		transition: all 0.2s ease;
		min-height: 2.5rem;
	}

	.sv-button-sm {
		min-height: 2rem;
		padding: 0.375rem 0.75rem;
		font-size: 0.8125rem;
	}
	.sv-button-md {
		min-height: 2.5rem;
		padding: 0.5rem 1rem;
		font-size: 0.875rem;
	}
	.sv-button-lg {
		min-height: 3rem;
		padding: 0.75rem 1.5rem;
		font-size: 1rem;
	}

	.sv-button-primary {
		background: #3b82f6;
		color: white;
	}
	.sv-button-primary:hover:not(:disabled) {
		background: #2563eb;
	}

	.sv-button-secondary {
		background: #e5e7eb;
		color: #374151;
	}
	.sv-button-secondary:hover:not(:disabled) {
		background: #d1d5db;
	}

	.sv-button-outline {
		background: transparent;
		color: #3b82f6;
		border: 1px solid #3b82f6;
	}
	.sv-button-outline:hover:not(:disabled) {
		background: #eff6ff;
	}

	.sv-button-ghost {
		background: transparent;
		color: #6b7280;
	}
	.sv-button-ghost:hover:not(:disabled) {
		background: #f3f4f6;
		color: #1f2937;
	}

	.button-icon {
		display: inline-flex;
		font-size: 1rem;
	}
</style>
