<script lang="ts">
	interface Props {
		name: string;
		src?: string | null;
		size?: 'sm' | 'md' | 'lg';
	}

	let { name, src, size = 'md' }: Props = $props();

	const sizes: Record<string, string> = {
		sm: 'h-6 w-6 text-xs',
		md: 'h-8 w-8 text-sm',
		lg: 'h-10 w-10 text-base'
	};

	const initials = $derived(
		name
			.split(' ')
			.map((n) => n[0])
			.join('')
			.toUpperCase()
			.slice(0, 2)
	);

	const colors = ['bg-primary-600', 'bg-emerald-600', 'bg-amber-600', 'bg-rose-600', 'bg-cyan-600', 'bg-violet-600'];
	const colorIndex = $derived(name.split('').reduce((acc, c) => acc + c.charCodeAt(0), 0) % colors.length);
</script>

{#if src}
	<img class="rounded-full object-cover {sizes[size]}" {src} alt={name} />
{:else}
	<div class="rounded-full flex items-center justify-center font-medium text-white {sizes[size]} {colors[colorIndex]}">
		{initials}
	</div>
{/if}
