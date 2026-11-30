<script lang="ts">
	import Avatar from '#lib/components/ui/Avatar.svelte';
	import PriorityIcon from './PriorityIcon.svelte';
	import Badge from '#lib/components/ui/Badge.svelte';

	interface TaskData {
		id: string;
		taskId: string;
		title: string;
		priority: string;
		assignee?: { id: string; name: string; avatar: string | null } | null;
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
	class="block rounded-lg border border-gray-800 bg-gray-900 p-3 hover:border-gray-700 transition-colors cursor-grab active:cursor-grabbing"
>
	<p class="text-xs text-gray-500 font-mono mb-1">{task.taskId}</p>
	<p class="text-sm text-gray-100 mb-2 line-clamp-2">{task.title}</p>

	{#if task.labels && task.labels.length > 0}
		<div class="flex flex-wrap gap-1 mb-2">
			{#each task.labels as tl}
				<Badge color={tl.label.color} size="sm">{tl.label.name}</Badge>
			{/each}
		</div>
	{/if}

	<div class="flex items-center justify-between">
		<PriorityIcon priority={task.priority} />
		{#if task.assignee}
			<Avatar name={task.assignee.name} src={task.assignee.avatar} size="sm" />
		{/if}
	</div>
</a>
