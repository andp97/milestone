<script lang="ts">
	let { data } = $props();
</script>

<svelte:head>
	<title>{data.workspace.name} - MileStone 🥌</title>
</svelte:head>

<div class="p-8">
	<h1 class="text-2xl font-bold text-gray-100 mb-2">{data.workspace.name}</h1>
	<p class="text-gray-400 mb-8">Select a project from the sidebar or create a new one.</p>

	<div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
		{#each data.projects as project}
			<a
				href="/{data.workspace.slug}/projects/{project.slug}/board"
				class="rounded-lg border border-gray-800 bg-gray-900 p-4 hover:border-gray-700 transition-colors"
			>
				<div class="flex items-center gap-3 mb-2">
					<div class="h-4 w-4 rounded" style="background-color: {project.color}"></div>
					<h3 class="font-semibold text-gray-100">{project.name}</h3>
				</div>
			</a>
		{/each}
		<a
			href="/{data.workspace.slug}/projects/new"
			class="rounded-lg border border-dashed border-gray-700 p-4 flex items-center justify-center text-gray-500 hover:border-gray-600 hover:text-gray-400 transition-colors"
		>
			<svg class="h-5 w-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
				<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4" />
			</svg>
			New project
		</a>
	</div>
</div>
