<script lang="ts">
	import Avatar from '#lib/components/ui/Avatar.svelte';
	import StatusBadge from './StatusBadge.svelte';
	import PriorityIcon from './PriorityIcon.svelte';
	import { formatDate } from '#lib/utils/dates.js';

	interface TaskData {
		id: string;
		taskId: string;
		title: string;
		status: string;
		priority: string;
		createdAt: string | Date;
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

<tr class="border-b border-gray-800 hover:bg-gray-800/40 transition-colors">
	<td class="px-3 py-2.5 w-8">
		<PriorityIcon priority={task.priority} />
	</td>
	<td class="px-3 py-2.5 w-32">
		<StatusBadge status={task.status} />
	</td>
	<td class="px-3 py-2.5 w-24 text-xs text-gray-500 font-mono shrink-0">{task.taskId}</td>
	<td class="px-3 py-2.5">
		<a {href} class="text-sm text-gray-100 hover:text-primary-300 transition-colors line-clamp-1">
			{task.title}
		</a>
	</td>
	<td class="hidden sm:table-cell px-3 py-2.5 w-32">
		{#if task.labels && task.labels.length > 0}
			<div class="flex gap-1 items-center">
				{#each task.labels.slice(0, 3) as tl}
					<span class="h-2 w-2 rounded-full flex-shrink-0" style="background-color: {tl.label.color}"></span>
				{/each}
			</div>
		{/if}
	</td>
	<td class="hidden sm:table-cell px-3 py-2.5 w-32 text-xs text-gray-500 truncate">
		{task.milestone?.name ?? ''}
	</td>
	<td class="px-3 py-2.5 w-28 text-xs text-gray-400">
		{formatDate(task.createdAt)}
	</td>
	<td class="px-3 py-2.5 w-10">
		{#if task.assignee}
			<Avatar name={task.assignee.name} src={task.assignee.avatar} size="sm" />
		{:else}
			<div class="h-6 w-6"></div>
		{/if}
	</td>
</tr>
