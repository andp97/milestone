<script lang="ts">
	import KanbanColumn from './KanbanColumn.svelte';
	import { TASK_STATUS_ORDER, TASK_STATUS_LABELS, STATUS_COLORS } from '$lib/utils/constants.js';

	interface TaskData {
		id: string;
		taskId: string;
		title: string;
		status: string;
		priority: string;
		position: number;
		assignee?: { id: string; name: string; avatar: string | null } | null;
		labels?: { label: { id: string; name: string; color: string } }[];
	}

	interface Props {
		tasks: TaskData[];
		workspaceSlug: string;
		projectSlug: string;
		canEdit: boolean;
		onmove: (taskId: string, newStatus: string, newPosition: number) => void;
		oncreate: (status: string) => void;
	}

	let { tasks, workspaceSlug, projectSlug, canEdit, onmove, oncreate }: Props = $props();

	let columns = $derived(
		TASK_STATUS_ORDER.map((status) => ({
			status,
			label: TASK_STATUS_LABELS[status],
			color: STATUS_COLORS[status],
			tasks: tasks
				.filter((t) => t.status === status)
				.sort((a, b) => a.position - b.position)
		}))
	);
</script>

<div class="flex gap-3 sm:gap-4 p-3 sm:p-6 overflow-x-auto h-full">
	{#each columns as column (column.status)}
		<KanbanColumn
			status={column.status}
			label={column.label}
			color={column.color}
			tasks={column.tasks}
			{workspaceSlug}
			{projectSlug}
			{canEdit}
			{onmove}
			oncreate={() => oncreate(column.status)}
		/>
	{/each}
</div>
