<script lang="ts">
	import Sidebar from '$lib/components/layout/Sidebar.svelte';
	import CommandPalette from '$lib/components/layout/CommandPalette.svelte';
	import Timer from '$lib/components/time/Timer.svelte';

	let { data, children } = $props();
	let collapsed = $state(false);
	let commandPaletteOpen = $state(false);

	function handleGlobalKeydown(e: KeyboardEvent) {
		// Cmd+K for command palette
		if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
			e.preventDefault();
			commandPaletteOpen = !commandPaletteOpen;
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
		<div class="flex items-center justify-end px-4 py-1 border-b border-gray-800 bg-gray-950 min-h-[36px]">
			<Timer />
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
