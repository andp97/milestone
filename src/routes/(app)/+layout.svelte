<script lang="ts">
	import KeyboardShortcuts from '$lib/components/ui/KeyboardShortcuts.svelte';

	let { data, children } = $props();

	let showShortcuts = $state(false);

	function handleKeydown(e: KeyboardEvent) {
		const tag = (e.target as HTMLElement).tagName;
		if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || (e.target as HTMLElement).isContentEditable) return;
		if (e.key === '?' && !e.metaKey && !e.ctrlKey) {
			showShortcuts = !showShortcuts;
		}
	}
</script>

<svelte:window onkeydown={handleKeydown} />

{@render children()}

<KeyboardShortcuts bind:open={showShortcuts} />
