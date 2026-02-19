<script lang="ts">
	import Badge from '$lib/components/ui/Badge.svelte';
	import { formatDate } from '$lib/utils/dates.js';

	interface Props {
		milestone: {
			id: string;
			name: string;
			description: string | null;
			targetDate: string | Date | null;
			status: string;
			totalTasks: number;
			doneTasks: number;
		};
	}

	let { milestone }: Props = $props();

	const progress = $derived(milestone.totalTasks > 0 ? (milestone.doneTasks / milestone.totalTasks) * 100 : 0);
	const statusColors: Record<string, string> = {
		ACTIVE: '#6366f1',
		COMPLETED: '#22c55e',
		CANCELLED: '#94a3b8'
	};
</script>

<div class="rounded-lg border border-gray-800 bg-gray-900 p-4 space-y-3">
	<div class="flex items-start justify-between">
		<div>
			<h3 class="font-semibold text-gray-100">{milestone.name}</h3>
			{#if milestone.description}
				<p class="text-sm text-gray-400 mt-1">{milestone.description}</p>
			{/if}
		</div>
		<Badge color={statusColors[milestone.status]} size="sm">{milestone.status}</Badge>
	</div>

	{#if milestone.targetDate}
		<p class="text-xs text-gray-500">Target: {formatDate(milestone.targetDate)}</p>
	{/if}

	<!-- Progress bar -->
	<div class="space-y-1">
		<div class="flex justify-between text-xs text-gray-500">
			<span>{milestone.doneTasks}/{milestone.totalTasks} tasks</span>
			<span>{Math.round(progress)}%</span>
		</div>
		<div class="h-1.5 bg-gray-800 rounded-full overflow-hidden">
			<div class="h-full bg-primary-500 rounded-full transition-all" style="width: {progress}%"></div>
		</div>
	</div>
</div>
