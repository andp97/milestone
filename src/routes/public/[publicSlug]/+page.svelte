<script lang="ts">
	import TaskCard from '$lib/components/task/TaskCard.svelte';
	import MilestoneCard from '$lib/components/milestone/MilestoneCard.svelte';
	import { TASK_STATUS_ORDER, TASK_STATUS_LABELS, STATUS_COLORS } from '$lib/utils/constants.js';

	let { data } = $props();

	const columns = TASK_STATUS_ORDER.map((status) => ({
		status,
		label: TASK_STATUS_LABELS[status],
		color: STATUS_COLORS[status],
		tasks: data.tasks.filter((t: any) => t.status === status).sort((a: any, b: any) => a.position - b.position)
	}));
</script>

<svelte:head>
	<title>{data.project.name} - Public Board</title>
</svelte:head>

<div class="min-h-screen bg-gray-950">
	<header class="border-b border-gray-800 px-6 py-4">
		<div class="flex items-center gap-3">
			<div class="h-5 w-5 rounded" style="background-color: {data.project.color}"></div>
			<h1 class="text-lg font-bold text-gray-100">{data.project.name}</h1>
			<span class="text-xs bg-gray-800 text-gray-400 px-2 py-0.5 rounded">Public Board</span>
		</div>
	</header>

	<!-- Milestones -->
	{#if data.milestones.length > 0}
		<div class="px-6 py-4 border-b border-gray-800">
			<h2 class="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-3">Milestones</h2>
			<div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
				{#each data.milestones as ms}
					<MilestoneCard milestone={ms} />
				{/each}
			</div>
		</div>
	{/if}

	<!-- Kanban -->
	<div class="flex gap-4 p-6 overflow-x-auto">
		{#each columns as column}
			<div class="flex-shrink-0 w-72">
				<div class="flex items-center gap-2 px-3 py-2 mb-2">
					<div class="h-2.5 w-2.5 rounded-full" style="background-color: {column.color}"></div>
					<span class="text-sm font-medium text-gray-300">{column.label}</span>
					<span class="text-xs text-gray-500">{column.tasks.length}</span>
				</div>
				<div class="space-y-2">
					{#each column.tasks as task (task.id)}
						<div class="rounded-lg border border-gray-800 bg-gray-900 p-3">
							<p class="text-sm text-gray-100 mb-2">{task.title}</p>
							{#if task.assignee}
								<span class="text-xs text-gray-500">{task.assignee.name}</span>
							{/if}
						</div>
					{/each}
				</div>
			</div>
		{/each}
	</div>
</div>
