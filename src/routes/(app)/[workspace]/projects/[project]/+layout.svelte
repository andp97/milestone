<script lang="ts">
	import { page } from '$app/stores';
	import Topbar from '$lib/components/layout/Topbar.svelte';

	let { data, children } = $props();

	let activeView = $derived.by(() => {
		const path = $page.url.pathname;
		if (path.includes('/settings')) return 'settings' as const;
		if (path.includes('/milestones')) return 'milestones' as const;
		if (path.includes('/list')) return 'list' as const;
		return 'board' as const;
	});
</script>

<div class="flex flex-col h-full">
	<Topbar
		workspaceSlug={data.workspace.slug}
		projectName={data.project.name}
		projectSlug={data.project.slug}
		projectColor={data.project.color}
		{activeView}
	/>
	<div class="flex-1 overflow-y-auto">
		{@render children()}
	</div>
</div>
