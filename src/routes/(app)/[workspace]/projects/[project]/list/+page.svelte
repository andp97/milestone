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
</script>

<svelte:head>
	<title>List - {data.project.name} - Milestone</title>
</svelte:head>

<div class="p-6">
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

	<!-- Task list -->
	<div class="rounded-lg border border-gray-800 overflow-hidden">
		<div class="flex items-center gap-4 px-4 py-2 bg-gray-900 border-b border-gray-800 text-xs font-medium text-gray-500 uppercase tracking-wider">
			<span class="w-4"></span>
			<span class="w-24">Status</span>
			<span class="flex-1">Title</span>
			<span class="w-20">Assignee</span>
		</div>
		{#each data.tasks as task (task.id)}
			<TaskRow
				{task}
				href="/{data.workspace.slug}/projects/{data.project.slug}/tasks/{task.id}"
			/>
		{/each}
		{#if data.tasks.length === 0}
			<div class="px-4 py-8 text-center text-gray-500">No tasks found</div>
		{/if}
	</div>
</div>
