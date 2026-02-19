<script lang="ts">
	import { goto } from '$app/navigation';

	interface Props {
		open: boolean;
		workspaceSlug: string;
		projects: { name: string; slug: string; color: string }[];
	}

	let { open = $bindable(), workspaceSlug, projects }: Props = $props();

	let query = $state('');
	let selectedIndex = $state(0);

	interface CommandItem {
		label: string;
		description?: string;
		action: () => void;
		color?: string;
	}

	let items = $derived.by(() => {
		const results: CommandItem[] = [];
		const q = query.toLowerCase();

		// Projects
		for (const p of projects) {
			if (!q || p.name.toLowerCase().includes(q)) {
				results.push({
					label: p.name,
					description: 'Open project board',
					color: p.color,
					action: () => goto(`/${workspaceSlug}/projects/${p.slug}/board`)
				});
			}
		}

		// Navigation commands
		const navCommands: CommandItem[] = [
			{ label: 'New workspace', action: () => goto('/new-workspace') },
			{ label: 'New project', action: () => goto(`/${workspaceSlug}/projects/new`) },
			{ label: 'Workspace settings', action: () => goto(`/${workspaceSlug}/settings`) }
		];

		for (const cmd of navCommands) {
			if (!q || cmd.label.toLowerCase().includes(q)) {
				results.push(cmd);
			}
		}

		return results.slice(0, 10);
	});

	$effect(() => {
		if (open) {
			query = '';
			selectedIndex = 0;
		}
	});

	function handleKeydown(e: KeyboardEvent) {
		if (e.key === 'ArrowDown') {
			e.preventDefault();
			selectedIndex = Math.min(selectedIndex + 1, items.length - 1);
		} else if (e.key === 'ArrowUp') {
			e.preventDefault();
			selectedIndex = Math.max(selectedIndex - 1, 0);
		} else if (e.key === 'Enter' && items[selectedIndex]) {
			e.preventDefault();
			items[selectedIndex].action();
			open = false;
		} else if (e.key === 'Escape') {
			open = false;
		}
	}
</script>

{#if open}
	<!-- svelte-ignore a11y_no_static_element_interactions -->
	<div
		class="fixed inset-0 z-50 flex items-start justify-center pt-[20vh] bg-black/60 backdrop-blur-sm"
		onclick={(e) => e.target === e.currentTarget && (open = false)}
		onkeydown={handleKeydown}
	>
		<div class="w-full max-w-lg bg-gray-850 rounded-xl border border-gray-700 shadow-2xl overflow-hidden">
			<div class="flex items-center px-4 border-b border-gray-700">
				<svg class="h-5 w-5 text-gray-500 mr-2 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
					<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
				</svg>
				<input
					class="flex-1 bg-transparent py-3 text-sm text-gray-100 placeholder-gray-500 outline-none"
					bind:value={query}
					placeholder="Search projects, commands..."
					autofocus
				/>
				<kbd class="text-xs text-gray-500 bg-gray-800 px-1.5 py-0.5 rounded">esc</kbd>
			</div>

			{#if items.length > 0}
				<div class="max-h-72 overflow-y-auto py-2">
					{#each items as item, i (item.label)}
						<button
							class="w-full flex items-center gap-3 px-4 py-2 text-left text-sm transition-colors {i === selectedIndex ? 'bg-gray-800 text-gray-100' : 'text-gray-300 hover:bg-gray-800/50'}"
							onclick={() => { item.action(); open = false; }}
							onmouseenter={() => (selectedIndex = i)}
						>
							{#if item.color}
								<div class="h-3 w-3 rounded-sm flex-shrink-0" style="background-color: {item.color}"></div>
							{:else}
								<svg class="h-4 w-4 text-gray-500 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
									<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7" />
								</svg>
							{/if}
							<div class="flex-1 min-w-0">
								<span class="truncate">{item.label}</span>
								{#if item.description}
									<span class="text-xs text-gray-500 ml-2">{item.description}</span>
								{/if}
							</div>
						</button>
					{/each}
				</div>
			{:else}
				<div class="px-4 py-8 text-center text-sm text-gray-500">No results found</div>
			{/if}
		</div>
	</div>
{/if}
