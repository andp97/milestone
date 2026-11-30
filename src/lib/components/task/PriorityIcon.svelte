<script lang="ts">
	import { PRIORITY_COLORS } from '#lib/utils/constants.js';

	interface Props {
		priority: string;
		size?: 'sm' | 'md';
	}

	let { priority, size = 'sm' }: Props = $props();

	const sizeClass = $derived(size === 'sm' ? 'h-4 w-4' : 'h-5 w-5');
	const barCount = $derived(({ NONE: 0, LOW: 1, MEDIUM: 2, HIGH: 3, URGENT: 4 } as Record<string, number>)[priority] ?? 0);
	const color = $derived(PRIORITY_COLORS[priority] || '#94a3b8');
</script>

<svg class={sizeClass} viewBox="0 0 16 16" fill="none">
	{#each Array(4) as _, i}
		<rect
			x={i * 4}
			y={12 - (i + 1) * 3}
			width="3"
			height={(i + 1) * 3}
			rx="0.5"
			fill={i < barCount ? color : '#334155'}
		/>
	{/each}
</svg>
