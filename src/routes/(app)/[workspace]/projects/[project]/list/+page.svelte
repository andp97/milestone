<script lang="ts">
	import { goto } from '$app/navigation';
	import { page } from '$app/stores';
	import TaskRow from '$lib/components/task/TaskRow.svelte';
	import Select from '$lib/components/ui/Select.svelte';
	import { TASK_STATUS_LABELS, TASK_PRIORITY_LABELS } from '$lib/utils/constants.js';

	let { data } = $props();

	function setFilter(key: string, value: string) {
		const url = new URL($page.url);
		if (value) url.searchParams.set(key, value);
		else url.searchParams.delete(key);
		goto(url.toString(), { replaceState: true, invalidateAll: true });
	}

	function setSort(col: string) {
		const url = new URL($page.url);
		if (data.filters.sort === col) {
			url.searchParams.set('dir', data.filters.dir === 'asc' ? 'desc' : 'asc');
		} else {
			url.searchParams.set('sort', col);
			url.searchParams.set('dir', 'asc');
		}
		goto(url.toString(), { replaceState: true, invalidateAll: true });
	}

	function sortDir(col: string): 'asc' | 'desc' | null {
		return data.filters.sort === col ? (data.filters.dir as 'asc' | 'desc') : null;
	}
</script>

{#snippet sortIcon(col: string)}
	{@const dir = sortDir(col)}
	{#if dir === 'asc'}
		<svg class="h-3 w-3 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
			<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M5 15l7-7 7 7" />
		</svg>
	{:else if dir === 'desc'}
		<svg class="h-3 w-3 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
			<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M19 9l-7 7-7-7" />
		</svg>
	{:else}
		<svg class="h-3 w-3 flex-shrink-0 opacity-0 group-hover:opacity-50" fill="none" stroke="currentColor" viewBox="0 0 24 24">
			<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M5 15l7-7 7 7" />
		</svg>
	{/if}
{/snippet}

<svelte:head>
	<title>List - {data.project.name} - MileStone 🥌</title>
</svelte:head>

<div class="p-3 sm:p-6">
	<!-- Filters -->
	<div class="flex flex-wrap gap-3 mb-4">
		<Select value={data.filters.status || ''} onchange={(e) => setFilter('status', e.currentTarget.value)}>
			<option value="">All statuses</option>
			{#each Object.entries(TASK_STATUS_LABELS) as [key, label]}
				<option value={key}>{label}</option>
			{/each}
		</Select>

		<Select value={data.filters.priority || ''} onchange={(e) => setFilter('priority', e.currentTarget.value)}>
			<option value="">All priorities</option>
			{#each Object.entries(TASK_PRIORITY_LABELS) as [key, label]}
				<option value={key}>{label}</option>
			{/each}
		</Select>

		<Select value={data.filters.assignee || ''} onchange={(e) => setFilter('assignee', e.currentTarget.value)}>
			<option value="">All assignees</option>
			{#each data.members as member}
				<option value={member.id}>{member.name}</option>
			{/each}
		</Select>

		<Select value={data.filters.milestone || ''} onchange={(e) => setFilter('milestone', e.currentTarget.value)}>
			<option value="">All milestones</option>
			{#each data.milestones as ms}
				<option value={ms.id}>{ms.name}</option>
			{/each}
		</Select>
	</div>

	<!-- Task table -->
	<div class="rounded-lg border border-gray-800 overflow-x-auto">
		<table class="w-full border-collapse">
			<thead>
				<tr class="bg-gray-900 border-b border-gray-800">
					<th class="px-3 py-2 w-8">
						<button
							onclick={() => setSort('priority')}
							class="group flex items-center gap-1 text-xs font-semibold uppercase tracking-wider transition-colors {sortDir('priority') ? 'text-gray-200' : 'text-gray-500 hover:text-gray-300'}"
							title="Sort by priority"
						>
							<svg class="h-3.5 w-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
								<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 4h13M3 8h9m-9 4h6m4 0l4-4m0 0l4 4m-4-4v12" />
							</svg>
							{@render sortIcon('priority')}
						</button>
					</th>
					<th class="px-3 py-2 w-32 text-left">
						<button
							onclick={() => setSort('status')}
							class="group flex items-center gap-1 text-xs font-semibold uppercase tracking-wider transition-colors {sortDir('status') ? 'text-gray-200' : 'text-gray-500 hover:text-gray-300'}"
						>
							Status
							{@render sortIcon('status')}
						</button>
					</th>
					<th class="px-3 py-2 text-left">
						<button
							onclick={() => setSort('title')}
							class="group flex items-center gap-1 text-xs font-semibold uppercase tracking-wider transition-colors {sortDir('title') ? 'text-gray-200' : 'text-gray-500 hover:text-gray-300'}"
						>
							Title
							{@render sortIcon('title')}
						</button>
					</th>
					<th class="hidden sm:table-cell px-3 py-2 w-32 text-left text-xs font-semibold uppercase tracking-wider text-gray-500">Labels</th>
					<th class="hidden sm:table-cell px-3 py-2 w-32 text-left text-xs font-semibold uppercase tracking-wider text-gray-500">Milestone</th>
					<th class="px-3 py-2 w-28 text-left">
						<button
							onclick={() => setSort('createdAt')}
							class="group flex items-center gap-1 text-xs font-semibold uppercase tracking-wider transition-colors {sortDir('createdAt') ? 'text-gray-200' : 'text-gray-500 hover:text-gray-300'}"
						>
							Created
							{@render sortIcon('createdAt')}
						</button>
					</th>
					<th class="px-3 py-2 w-10"></th>
				</tr>
			</thead>
			<tbody>
				{#each data.tasks as task (task.id)}
					<TaskRow
						{task}
						href="/{data.workspace.slug}/projects/{data.project.slug}/tasks/{task.id}"
					/>
				{/each}
				{#if data.tasks.length === 0}
					<tr>
						<td colspan="7" class="px-4 py-8 text-center text-gray-500">No tasks found</td>
					</tr>
				{/if}
			</tbody>
		</table>
	</div>
</div>
