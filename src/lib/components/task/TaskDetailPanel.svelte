<script lang="ts">
	import type { Snippet } from 'svelte';
	import StatusBadge from './StatusBadge.svelte';
	import PriorityIcon from './PriorityIcon.svelte';
	import Avatar from '#lib/components/ui/Avatar.svelte';
	import Timer from '#lib/components/time/Timer.svelte';
	import TimeEntryForm from '#lib/components/time/TimeEntryForm.svelte';
	import TimeEntrySummary from '#lib/components/time/TimeEntrySummary.svelte';
	import { TASK_STATUS_LABELS, TASK_PRIORITY_LABELS } from '#lib/utils/constants.js';
	import { formatDate, formatDuration } from '#lib/utils/dates.js';
	import { renderMarkdown } from '#lib/utils/markdown.js';

	interface Props {
		task: any;
		members: any[];
		milestones: any[];
		labels: any[];
		timeEntries: any[];
		totalTime: number;
		currentUserId: string;
		canEdit: boolean;
		onupdate: (field: string, value: any) => void;
		children: Snippet;
	}

	let {
		task,
		members,
		milestones,
		labels,
		timeEntries,
		totalTime,
		currentUserId,
		canEdit,
		onupdate,
		children
	}: Props = $props();

	let editing = $state(false);
	let editTitle = $state(task.title);
	let editDescription = $state(task.description || '');
	let copied = $state(false);

	async function copyTaskId() {
		await navigator.clipboard.writeText(task.taskId);
		copied = true;
		setTimeout(() => (copied = false), 1500);
	}
	let showLogForm = $state(false);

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
			<div class="flex items-center gap-2">
				<button
					onclick={copyTaskId}
					title="Copy task ID"
					class="text-sm text-gray-500 font-mono hover:text-gray-300 transition-colors cursor-pointer select-none"
				>{copied ? 'Copied!' : task.taskId}</button>
				<h1
					class="text-xl font-bold text-gray-100 {canEdit ? 'cursor-pointer hover:text-primary-300' : ''}"
					ondblclick={() => canEdit && (editing = true)}
				>
					{task.title}
				</h1>
			</div>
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

		<!-- Time Tracking -->
		<div class="space-y-3">
			<div class="flex items-center justify-between">
				<h3 class="text-sm font-medium text-gray-400">Time Tracking</h3>
				<div class="flex items-center gap-2">
					<Timer taskId={task.id} taskTitle={task.title} />
					<button
						onclick={() => (showLogForm = !showLogForm)}
						class="text-xs text-gray-500 hover:text-gray-300 transition-colors"
					>
						{showLogForm ? 'Cancel' : '+ Log time'}
					</button>
				</div>
			</div>

			{#if showLogForm}
				<TimeEntryForm taskId={task.id} onlogged={() => (showLogForm = false)} />
			{/if}

			<TimeEntrySummary entries={timeEntries} {totalTime} {currentUserId} />
		</div>

		<!-- Comments slot -->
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

			<!-- Time tracked (total summary in sidebar) -->
			<div>
				<label class="block text-xs font-medium text-gray-500 mb-1">Time tracked</label>
				<span class="text-sm font-mono text-gray-300">{totalTime > 0 ? formatDuration(totalTime) : 'None'}</span>
			</div>

			<!-- Created -->
			<div>
				<label class="block text-xs font-medium text-gray-500 mb-1">Created</label>
				<span class="text-sm text-gray-400">{formatDate(task.createdAt)} by {task.creator.name}</span>
			</div>
		</div>
	</div>
</div>
