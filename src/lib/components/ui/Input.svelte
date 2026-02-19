<script lang="ts">
	import type { HTMLInputAttributes } from 'svelte/elements';

	interface Props extends HTMLInputAttributes {
		label?: string;
		error?: string;
	}

	let { label, error, class: className = '', id, ...rest }: Props = $props();

	const inputId = $derived(id || label?.toLowerCase().replace(/\s+/g, '-'));
</script>

<div class="space-y-1">
	{#if label}
		<label for={inputId} class="block text-sm font-medium text-gray-300">{label}</label>
	{/if}
	<input
		id={inputId}
		class="w-full rounded bg-gray-800 border border-gray-700 px-3 py-2 text-sm text-gray-100 placeholder-gray-500 focus:border-primary-500 focus:outline-none focus:ring-1 focus:ring-primary-500 {error ? 'border-red-500' : ''} {className}"
		{...rest}
	/>
	{#if error}
		<p class="text-xs text-red-400">{error}</p>
	{/if}
</div>
