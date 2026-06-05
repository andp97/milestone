<script lang="ts">
	import { dndzone } from 'svelte-dnd-action';
	import TaskCard from '$lib/components/task/TaskCard.svelte';
	import { flip } from 'svelte/animate';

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
		status: string;
		label: string;
		color: string;
		tasks: TaskData[];
		workspaceSlug: string;
		projectSlug: string;
		canEdit: boolean;
		onmove: (taskId: string, newStatus: string, newPosition: number) => void;
		oncreate: () => void;
	}

	let { status, label, color, tasks, workspaceSlug, projectSlug, canEdit, onmove, oncreate }: Props = $props();

	let items = $state<TaskData[]>([]);
	$effect(() => {
		items = [...tasks];
	});

	function handleConsider(e: CustomEvent<{ items: TaskData[] }>) {
		items = e.detail.items;
	}

	function handleFinalize(e: CustomEvent<{ items: TaskData[] }>) {
		items = e.detail.items;
		// Calculate positions for moved items
		for (let i = 0; i < items.length; i++) {
			const item = items[i];
			if (item.status !== status || item.position !== getExpectedPosition(i)) {
				const prev = i > 0 ? items[i - 1].position : 0;
				const next = i < items.length - 1 ? items[i + 1].position : prev + 2000;
				const newPos = (prev + next) / 2;
				onmove(item.id, status, newPos);
			}
		}
	}

	function getExpectedPosition(index: number): number {
		return tasks[index]?.position ?? 0;
	}
</script>

<div class="flex-shrink-0 w-72 flex flex-col bg-gray-900/50 rounded-lg" data-status={status}>
	<div class="flex items-center justify-between px-3 py-2 border-b border-gray-800">
		<div class="flex items-center gap-2">
			<div class="h-2.5 w-2.5 rounded-full" style="background-color: {color}"></div>
			<span class="text-sm font-medium text-gray-300">{label}</span>
			<span class="text-xs text-gray-500">{items.length}</span>
		</div>
		{#if canEdit}
		<button
			class="p-0.5 rounded hover:bg-gray-800 text-gray-500 hover:text-gray-300"
			aria-label="Add task to {label}"
			onclick={oncreate}
		>
			<svg class="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
				<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4" />
			</svg>
		</button>
		{/if}
	</div>

	<div
		class="flex-1 overflow-y-auto p-2 space-y-2 min-h-[100px]"
		use:dndzone={{ items, flipDurationMs: 200, dropTargetStyle: {}, dragDisabled: !canEdit }}
		onconsider={handleConsider}
		onfinalize={handleFinalize}
	>
		{#each items as task (task.id)}
			<div animate:flip={{ duration: 200 }}>
				<TaskCard
					{task}
					href="/{workspaceSlug}/projects/{projectSlug}/tasks/{task.id}"
				/>
			</div>
		{/each}
	</div>
</div>
