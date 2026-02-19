<script lang="ts">
	import type { Snippet } from 'svelte';
	import type { HTMLButtonAttributes } from 'svelte/elements';

	interface Props extends HTMLButtonAttributes {
		variant?: 'primary' | 'secondary' | 'ghost' | 'danger';
		size?: 'sm' | 'md' | 'lg';
		loading?: boolean;
		children: Snippet;
	}

	let { variant = 'primary', size = 'md', loading = false, children, class: className = '', ...rest }: Props = $props();

	const base = 'inline-flex items-center justify-center font-medium rounded transition-colors focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2 focus:ring-offset-gray-900 disabled:opacity-50 disabled:cursor-not-allowed';

	const variants: Record<string, string> = {
		primary: 'bg-primary-600 text-white hover:bg-primary-700',
		secondary: 'bg-gray-700 text-gray-100 hover:bg-gray-600',
		ghost: 'bg-transparent text-gray-300 hover:bg-gray-800 hover:text-gray-100',
		danger: 'bg-red-600 text-white hover:bg-red-700'
	};

	const sizes: Record<string, string> = {
		sm: 'px-2.5 py-1.5 text-xs',
		md: 'px-4 py-2 text-sm',
		lg: 'px-6 py-3 text-base'
	};
</script>

<button class="{base} {variants[variant]} {sizes[size]} {className}" disabled={loading || rest.disabled} {...rest}>
	{#if loading}
		<svg class="animate-spin -ml-1 mr-2 h-4 w-4" fill="none" viewBox="0 0 24 24">
			<circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
			<path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"></path>
		</svg>
	{/if}
	{@render children()}
</button>
