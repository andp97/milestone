<script lang="ts">
	import type { Snippet } from 'svelte';

	interface Props {
		open: boolean;
		onclose: () => void;
		title: string;
		children: Snippet;
	}

	let { open = $bindable(), onclose, title, children }: Props = $props();

	function handleBackdrop(e: MouseEvent) {
		if (e.target === e.currentTarget) {
			open = false;
			onclose();
		}
	}

	function handleKeydown(e: KeyboardEvent) {
		if (e.key === 'Escape') {
			open = false;
			onclose();
		}
	}
</script>

{#if open}
	<!-- svelte-ignore a11y_no_static_element_interactions -->
	<div
		class="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm"
		onclick={handleBackdrop}
		onkeydown={handleKeydown}
	>
		<div role="dialog" aria-modal="true" aria-labelledby="dialog-title" class="bg-gray-850 rounded-lg border border-gray-700 shadow-xl w-full max-w-md mx-4 p-6">
			<h2 id="dialog-title" class="text-lg font-semibold text-gray-100 mb-4">{title}</h2>
			{@render children()}
		</div>
	</div>
{/if}
