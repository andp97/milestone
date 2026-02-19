<script lang="ts">
	import type { HTMLSelectAttributes } from 'svelte/elements';
	import type { Snippet } from 'svelte';

	interface Props extends HTMLSelectAttributes {
		label?: string;
		children: Snippet;
	}

	let { label, class: className = '', id, children, ...rest }: Props = $props();
	const selectId = $derived(id || label?.toLowerCase().replace(/\s+/g, '-'));
</script>

<div class="space-y-1">
	{#if label}
		<label for={selectId} class="block text-sm font-medium text-gray-300">{label}</label>
	{/if}
	<select
		id={selectId}
		class="w-full rounded bg-gray-800 border border-gray-700 px-3 py-2 text-sm text-gray-100 focus:border-primary-500 focus:outline-none focus:ring-1 focus:ring-primary-500 {className}"
		{...rest}
	>
		{@render children()}
	</select>
</div>
