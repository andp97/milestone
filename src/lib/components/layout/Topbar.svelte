<script lang="ts">
	interface Props {
		workspaceSlug: string;
		projectName: string;
		projectSlug: string;
		projectColor: string;
		activeView: 'board' | 'list' | 'milestones' | 'settings';
	}

	let { workspaceSlug, projectName, projectSlug, projectColor, activeView }: Props = $props();

	const views = $derived([
		{ id: 'board', label: 'Board', href: `/${workspaceSlug}/projects/${projectSlug}/board` },
		{ id: 'list', label: 'List', href: `/${workspaceSlug}/projects/${projectSlug}/list` },
		{ id: 'milestones', label: 'Milestones', href: `/${workspaceSlug}/projects/${projectSlug}/milestones` },
		{ id: 'settings', label: 'Settings', href: `/${workspaceSlug}/projects/${projectSlug}/settings` }
	]);
</script>

<header class="flex items-center border-b border-gray-800 h-14 px-4 gap-3 min-w-0">
	<div class="flex items-center gap-2 flex-shrink-0 min-w-0 max-w-[40%] sm:max-w-none">
		<div class="h-3.5 w-3.5 rounded flex-shrink-0" style="background-color: {projectColor}"></div>
		<h1 class="text-sm sm:text-base font-semibold text-gray-100 truncate">{projectName}</h1>
	</div>

	<nav class="flex items-center gap-1 overflow-x-auto scrollbar-none flex-1 min-w-0">
		{#each views as view}
			<a
				href={view.href}
				class="flex-shrink-0 px-2.5 sm:px-3 py-1.5 text-sm rounded transition-colors {activeView === view.id ? 'bg-gray-800 text-gray-100' : 'text-gray-400 hover:text-gray-200 hover:bg-gray-800/50'}"
			>
				{view.label}
			</a>
		{/each}
	</nav>
</header>
