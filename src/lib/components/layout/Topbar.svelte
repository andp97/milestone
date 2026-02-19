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

<header class="flex items-center border-b border-gray-800 h-14 px-6">
	<div class="flex items-center gap-3">
		<div class="h-4 w-4 rounded" style="background-color: {projectColor}"></div>
		<h1 class="text-base font-semibold text-gray-100">{projectName}</h1>
	</div>

	<nav class="flex items-center gap-1 ml-8">
		{#each views as view}
			<a
				href={view.href}
				class="px-3 py-1.5 text-sm rounded transition-colors {activeView === view.id ? 'bg-gray-800 text-gray-100' : 'text-gray-400 hover:text-gray-200 hover:bg-gray-800/50'}"
			>
				{view.label}
			</a>
		{/each}
	</nav>
</header>
