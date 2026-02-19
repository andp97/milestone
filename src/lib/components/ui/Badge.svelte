<script lang="ts">
	import type { Snippet } from 'svelte';

	interface Props {
		color?: string;
		variant?: 'solid' | 'outline';
		size?: 'sm' | 'md';
		children: Snippet;
	}

	let { color = '#6366f1', variant = 'solid', size = 'sm', children }: Props = $props();
</script>

{#if variant === 'solid'}
	<span
		class="inline-flex items-center rounded-full font-medium {size === 'sm' ? 'px-2 py-0.5 text-xs' : 'px-2.5 py-1 text-sm'}"
		style="background-color: {color}20; color: {color}"
	>
		{@render children()}
	</span>
{:else}
	<span
		class="inline-flex items-center rounded-full border font-medium {size === 'sm' ? 'px-2 py-0.5 text-xs' : 'px-2.5 py-1 text-sm'}"
		style="border-color: {color}40; color: {color}"
	>
		{@render children()}
	</span>
{/if}
