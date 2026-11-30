<script lang="ts">
	import { goto } from '$app/navigation';
	import Sidebar from '#lib/components/layout/Sidebar.svelte';
	import CommandPalette from '#lib/components/layout/CommandPalette.svelte';
	import KeyboardShortcuts from '#lib/components/ui/KeyboardShortcuts.svelte';
	import Timer from '#lib/components/time/Timer.svelte';

	let { data, children } = $props();
	let collapsed = $state(false);
	let mobileMenuOpen = $state(false);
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
		if (e.key === 'n' && !e.metaKey && !e.ctrlKey && !isEditable) {
			e.preventDefault();
			goto(`/${data.workspace.slug}/projects/new`);
		}
	}
</script>

<svelte:window onkeydown={handleGlobalKeydown} />

<!-- Mobile sidebar backdrop -->
{#if mobileMenuOpen}
	<!-- svelte-ignore a11y_no_static_element_interactions -->
	<div
		class="fixed inset-0 z-30 bg-black/50 md:hidden"
		onclick={() => (mobileMenuOpen = false)}
		onkeydown={(e) => e.key === 'Escape' && (mobileMenuOpen = false)}
	></div>
{/if}

<div class="flex h-screen overflow-hidden">
	<Sidebar
		user={data.user}
		workspace={data.workspace}
		workspaces={data.workspaces}
		projects={data.projects}
		bind:collapsed
		bind:mobileOpen={mobileMenuOpen}
	/>
	<div class="flex-1 flex flex-col overflow-hidden min-w-0">
		<!-- Top bar -->
		<div class="flex items-center gap-2 px-4 py-2 border-b border-gray-800 bg-gray-950 min-h-[48px]">
			<!-- Hamburger — mobile only -->
			<button
				class="md:hidden p-1 rounded text-gray-400 hover:text-gray-200 hover:bg-gray-800 transition-colors"
				onclick={() => (mobileMenuOpen = !mobileMenuOpen)}
				aria-label="Open menu"
			>
				<svg class="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
					<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6h16M4 12h16M4 18h16" />
				</svg>
			</button>
			<div class="flex-1"></div>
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
