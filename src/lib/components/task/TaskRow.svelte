<script lang="ts">
	import Avatar from '$lib/components/ui/Avatar.svelte';
	import StatusBadge from './StatusBadge.svelte';
	import PriorityIcon from './PriorityIcon.svelte';

	interface TaskData {
		id: string;
		title: string;
		status: string;
		priority: string;
		assignee?: { id: string; name: string; avatar: string | null } | null;
		milestone?: { id: string; name: string } | null;
		labels?: { label: { id: string; name: string; color: string } }[];
	}

	interface Props {
		task: TaskData;
		href: string;
	}

	let { task, href }: Props = $props();
</script>

<a
	{href}
	class="flex items-center gap-4 px-4 py-2.5 border-b border-gray-800 hover:bg-gray-800/50 transition-colors"
>
	<PriorityIcon priority={task.priority} />
	<StatusBadge status={task.status} />
	<span class="flex-1 text-sm text-gray-100 truncate">{task.title}</span>

	{#if task.labels && task.labels.length > 0}
		<div class="flex gap-1">
			{#each task.labels.slice(0, 3) as tl}
				<span class="h-2 w-2 rounded-full" style="background-color: {tl.label.color}"></span>
			{/each}
		</div>
	{/if}

	{#if task.milestone}
		<span class="text-xs text-gray-500 max-w-[100px] truncate">{task.milestone.name}</span>
	{/if}

	{#if task.assignee}
		<Avatar name={task.assignee.name} src={task.assignee.avatar} size="sm" />
	{:else}
		<div class="h-6 w-6"></div>
	{/if}
</a>
