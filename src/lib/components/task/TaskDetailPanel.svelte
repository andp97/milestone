<script lang="ts">
	import type { Snippet } from 'svelte';
	import StatusBadge from './StatusBadge.svelte';
	import PriorityIcon from './PriorityIcon.svelte';
	import Avatar from '$lib/components/ui/Avatar.svelte';
	import Select from '$lib/components/ui/Select.svelte';
	import { TASK_STATUS_LABELS, TASK_PRIORITY_LABELS } from '$lib/utils/constants.js';
	import { formatDate, formatDuration } from '$lib/utils/dates.js';
	import { renderMarkdown } from '$lib/utils/markdown.js';

	interface Props {
		task: any;
		members: any[];
		milestones: any[];
		labels: any[];
		totalTime: number;
		canEdit: boolean;
		onupdate: (field: string, value: any) => void;
		children: Snippet;
	}

	let { task, members, milestones, labels, totalTime, canEdit, onupdate, children }: Props = $props();

	let editing = $state(false);
	let editTitle = $state(task.title);
	let editDescription = $state(task.description || '');

	$effect(() => {
		editTitle = task.title;
	});

	$effect(() => {
		editDescription = task.description || '';
	});

	function saveTitle() {
		if (editTitle.trim() && editTitle !== task.title) {
			onupdate('title', editTitle.trim());
		}
		editing = false;
	}

	function saveDescription() {
		onupdate('description', editDescription);
	}
</script>

<div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
	<!-- Main content -->
	<div class="lg:col-span-2 space-y-6">
		<!-- Title -->
		{#if editing && canEdit}
			<input
				class="w-full bg-transparent text-xl font-bold text-gray-100 border-b border-primary-500 outline-none pb-1"
				bind:value={editTitle}
				onblur={saveTitle}
				onkeydown={(e) => e.key === 'Enter' && saveTitle()}
			/>
		{:else}
			<h1
				class="text-xl font-bold text-gray-100 {canEdit ? 'cursor-pointer hover:text-primary-300' : ''}"
				ondblclick={() => canEdit && (editing = true)}
			>
				{task.title}
			</h1>
		{/if}

		<!-- Description -->
		<div class="space-y-2">
			<h3 class="text-sm font-medium text-gray-400">Description</h3>
			{#if canEdit}
				<textarea
					class="w-full bg-gray-800 border border-gray-700 rounded px-3 py-2 text-sm text-gray-200 min-h-[120px] focus:border-primary-500 focus:outline-none"
					bind:value={editDescription}
					onblur={saveDescription}
					placeholder="Add a description..."
				></textarea>
			{:else if task.description}
				<div class="prose prose-invert prose-sm max-w-none">
					{@html renderMarkdown(task.description)}
				</div>
			{:else}
				<p class="text-sm text-gray-500">No description</p>
			{/if}
		</div>

		<!-- Slot for comments -->
		{@render children()}
	</div>

	<!-- Sidebar -->
	<div class="space-y-4">
		<div class="rounded-lg border border-gray-800 bg-gray-900 p-4 space-y-4">
			<!-- Status -->
			<div>
				<label class="block text-xs font-medium text-gray-500 mb-1">Status</label>
				{#if canEdit}
					<select
						class="w-full bg-gray-800 border border-gray-700 rounded px-2 py-1.5 text-sm text-gray-200"
						value={task.status}
						onchange={(e) => onupdate('status', e.currentTarget.value)}
					>
						{#each Object.entries(TASK_STATUS_LABELS) as [key, label]}
							<option value={key}>{label}</option>
						{/each}
					</select>
				{:else}
					<StatusBadge status={task.status} />
				{/if}
			</div>

			<!-- Priority -->
			<div>
				<label class="block text-xs font-medium text-gray-500 mb-1">Priority</label>
				{#if canEdit}
					<select
						class="w-full bg-gray-800 border border-gray-700 rounded px-2 py-1.5 text-sm text-gray-200"
						value={task.priority}
						onchange={(e) => onupdate('priority', e.currentTarget.value)}
					>
						{#each Object.entries(TASK_PRIORITY_LABELS) as [key, label]}
							<option value={key}>{label}</option>
						{/each}
					</select>
				{:else}
					<div class="flex items-center gap-2">
						<PriorityIcon priority={task.priority} />
						<span class="text-sm text-gray-300">{TASK_PRIORITY_LABELS[task.priority]}</span>
					</div>
				{/if}
			</div>

			<!-- Assignee -->
			<div>
				<label class="block text-xs font-medium text-gray-500 mb-1">Assignee</label>
				{#if canEdit}
					<select
						class="w-full bg-gray-800 border border-gray-700 rounded px-2 py-1.5 text-sm text-gray-200"
						value={task.assigneeId || ''}
						onchange={(e) => onupdate('assigneeId', e.currentTarget.value || null)}
					>
						<option value="">Unassigned</option>
						{#each members as member}
							<option value={member.id}>{member.name}</option>
						{/each}
					</select>
				{:else if task.assignee}
					<div class="flex items-center gap-2">
						<Avatar name={task.assignee.name} src={task.assignee.avatar} size="sm" />
						<span class="text-sm text-gray-300">{task.assignee.name}</span>
					</div>
				{:else}
					<span class="text-sm text-gray-500">Unassigned</span>
				{/if}
			</div>

			<!-- Milestone -->
			<div>
				<label class="block text-xs font-medium text-gray-500 mb-1">Milestone</label>
				{#if canEdit}
					<select
						class="w-full bg-gray-800 border border-gray-700 rounded px-2 py-1.5 text-sm text-gray-200"
						value={task.milestoneId || ''}
						onchange={(e) => onupdate('milestoneId', e.currentTarget.value || null)}
					>
						<option value="">No milestone</option>
						{#each milestones as ms}
							<option value={ms.id}>{ms.name}</option>
						{/each}
					</select>
				{:else if task.milestone}
					<span class="text-sm text-gray-300">{task.milestone.name}</span>
				{:else}
					<span class="text-sm text-gray-500">No milestone</span>
				{/if}
			</div>

			<!-- Time -->
			<div>
				<label class="block text-xs font-medium text-gray-500 mb-1">Time tracked</label>
				<span class="text-sm text-gray-300">{totalTime > 0 ? formatDuration(totalTime) : 'None'}</span>
			</div>

			<!-- Created -->
			<div>
				<label class="block text-xs font-medium text-gray-500 mb-1">Created</label>
				<span class="text-sm text-gray-400">{formatDate(task.createdAt)} by {task.creator.name}</span>
			</div>
		</div>
	</div>
</div>
