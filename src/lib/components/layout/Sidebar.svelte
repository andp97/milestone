<script lang="ts">
	import Avatar from '$lib/components/ui/Avatar.svelte';

	interface Props {
		user: { id: string; name: string; email: string; avatar: string | null };
		workspace: { name: string; slug: string };
		workspaces: { name: string; slug: string; role: string }[];
		projects: { id: string; name: string; slug: string; color: string }[];
		collapsed?: boolean;
		mobileOpen?: boolean;
	}

	let { user, workspace, workspaces, projects, collapsed = $bindable(false), mobileOpen = $bindable(false) }: Props = $props();
	let showWorkspaceSwitcher = $state(false);
</script>

<aside class="
	flex flex-col h-full bg-gray-900 border-r border-gray-800
	fixed inset-y-0 left-0 z-40 w-72
	md:static md:z-auto md:w-auto
	transition-transform duration-200
	{mobileOpen ? 'translate-x-0' : '-translate-x-full'}
	md:translate-x-0
	{collapsed ? 'md:w-16' : 'md:w-64'}
">
	<!-- Workspace header -->
	<div class="flex items-center gap-2 px-4 h-14 border-b border-gray-800">
		{#if !collapsed}
			<button
				class="flex-1 flex items-center gap-2 text-left rounded px-2 py-1 hover:bg-gray-800 transition-colors"
				onclick={() => (showWorkspaceSwitcher = !showWorkspaceSwitcher)}
			>
				<div class="h-6 w-6 rounded bg-primary-600 flex items-center justify-center text-xs font-bold text-white flex-shrink-0">
					{workspace.name[0]?.toUpperCase()}
				</div>
				<span class="text-sm font-semibold text-gray-100 truncate">{workspace.name}</span>
				<svg class="ml-auto h-4 w-4 text-gray-500 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
					<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 9l4-4 4 4m0 6l-4 4-4-4" />
				</svg>
			</button>
		{/if}
		<!-- Desktop collapse toggle -->
		<button
			class="hidden md:block p-1 rounded hover:bg-gray-800 text-gray-400 hover:text-gray-200"
			onclick={() => (collapsed = !collapsed)}
			aria-label="Toggle sidebar"
		>
			<svg class="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
				<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d={collapsed ? 'M13 5l7 7-7 7M5 5l7 7-7 7' : 'M11 19l-7-7 7-7m8 14l-7-7 7-7'} />
			</svg>
		</button>
		<!-- Mobile close button -->
		<button
			class="md:hidden ml-auto p-1 rounded hover:bg-gray-800 text-gray-400 hover:text-gray-200"
			onclick={() => (mobileOpen = false)}
			aria-label="Close menu"
		>
			<svg class="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
				<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
			</svg>
		</button>
	</div>

	<!-- Workspace switcher dropdown -->
	{#if showWorkspaceSwitcher && !collapsed}
		<div class="mx-3 mt-2 rounded border border-gray-700 bg-gray-850 shadow-lg">
			{#each workspaces as ws}
				<a
					href="/{ws.slug}"
					class="flex items-center gap-2 px-3 py-2 text-sm hover:bg-gray-800 transition-colors {ws.slug === workspace.slug ? 'text-primary-400' : 'text-gray-300'}"
					onclick={() => { showWorkspaceSwitcher = false; mobileOpen = false; }}
				>
					<div class="h-5 w-5 rounded bg-primary-600/20 flex items-center justify-center text-xs font-bold text-primary-400">
						{ws.name[0]?.toUpperCase()}
					</div>
					{ws.name}
				</a>
			{/each}
			<a href="/new-workspace" class="flex items-center gap-2 px-3 py-2 text-sm text-gray-400 hover:bg-gray-800 border-t border-gray-700">
				<svg class="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
					<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4" />
				</svg>
				New workspace
			</a>
		</div>
	{/if}

	<!-- Projects -->
	<div class="flex-1 overflow-y-auto py-4">
		{#if !collapsed}
			<div class="px-4 mb-2 flex items-center justify-between">
				<span class="text-xs font-semibold uppercase tracking-wider text-gray-500">Projects</span>
				<a href="/{workspace.slug}/projects/new" class="p-0.5 rounded hover:bg-gray-800 text-gray-500 hover:text-gray-300">
					<svg class="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
						<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4" />
					</svg>
				</a>
			</div>
			{#each projects as project}
				<a
					href="/{workspace.slug}/projects/{project.slug}/board"
					class="flex items-center gap-2 mx-2 px-2 py-1.5 rounded text-sm text-gray-300 hover:bg-gray-800 hover:text-gray-100 transition-colors"
					onclick={() => (mobileOpen = false)}
				>
					<div class="h-3 w-3 rounded-sm flex-shrink-0" style="background-color: {project.color}"></div>
					<span class="truncate">{project.name}</span>
				</a>
			{/each}
			{#if projects.length === 0}
				<p class="px-4 text-sm text-gray-500">No projects yet</p>
			{/if}
		{/if}
	</div>

	<!-- User footer -->
	<div class="border-t border-gray-800 px-4 py-3">
		<div class="flex items-center gap-2">
			<Avatar name={user.name} src={user.avatar} size="sm" />
			{#if !collapsed}
				<div class="flex-1 min-w-0">
					<p class="text-sm font-medium text-gray-200 truncate">{user.name}</p>
				</div>
				<form method="POST" action="/logout">
					<button type="submit" class="p-1 rounded hover:bg-gray-800 text-gray-500 hover:text-gray-300" title="Sign out">
						<svg class="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
							<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
						</svg>
					</button>
				</form>
			{/if}
		</div>
	</div>
</aside>
