<script lang="ts">
	import Sidebar from '$lib/components/layout/Sidebar.svelte';
	import CommandPalette from '$lib/components/layout/CommandPalette.svelte';
	import KeyboardShortcuts from '$lib/components/ui/KeyboardShortcuts.svelte';
	import Timer from '$lib/components/time/Timer.svelte';

	let { data, children } = $props();
	let collapsed = $state(false);
	let commandPaletteOpen = $state(false);
	let showShortcuts = $state(false);

	function handleGlobalKeydown(e: KeyboardEvent) {
		const tag = (e.target as HTMLElement).tagName;
		const isEditable = tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || (e.target as HTMLElement).isContentEditable;

		if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
			e.preventDefault();
			commandPaletteOpen = !commandPaletteOpen;
		}
		if (e.key === '?' && !e.metaKey && !e.ctrlKey && !isEditable) {
			showShortcuts = !showShortcuts;
		}
	}
</script>

<svelte:window onkeydown={handleGlobalKeydown} />

<div class="flex h-screen overflow-hidden">
	<Sidebar
		user={data.user}
		workspace={data.workspace}
		workspaces={data.workspaces}
		projects={data.projects}
		bind:collapsed
	/>
	<div class="flex-1 flex flex-col overflow-hidden">
		<!-- Global timer bar -->
		<div class="flex items-center justify-end gap-2 px-4 py-1 border-b border-gray-800 bg-gray-950 min-h-[36px]">
			<Timer />
			<button
				onclick={() => (showShortcuts = true)}
				class="h-5 w-5 rounded-full border border-gray-700 bg-gray-800 text-xs font-semibold text-gray-400 hover:border-gray-500 hover:text-gray-200 transition-colors flex items-center justify-center"
				aria-label="Keyboard shortcuts"
				title="Keyboard shortcuts (?)"
			>?</button>
		</div>
		<main class="flex-1 overflow-y-auto">
			{@render children()}
		</main>
	</div>
</div>

<CommandPalette
	bind:open={commandPaletteOpen}
	workspaceSlug={data.workspace.slug}
	projects={data.projects}
/>

<KeyboardShortcuts bind:open={showShortcuts} />
