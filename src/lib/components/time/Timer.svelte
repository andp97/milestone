<script lang="ts">
	import { timer, elapsed, startTimer, stopTimer, loadActiveTimer } from '#lib/stores/timer.js';
	import { formatDuration } from '#lib/utils/dates.js';
	import { onMount } from 'svelte';
	import Button from '#lib/components/ui/Button.svelte';

	interface Props {
		taskId?: string;
		taskTitle?: string;
	}

	let { taskId, taskTitle }: Props = $props();

	onMount(() => {
		loadActiveTimer();
	});
</script>

{#if $timer.active}
	<div class="flex items-center gap-2 px-3 py-1.5 bg-primary-600/10 border border-primary-500/30 rounded-lg">
		<div class="h-2 w-2 rounded-full bg-primary-500 animate-pulse"></div>
		<span class="text-sm text-primary-300 font-mono">{formatDuration($elapsed)}</span>
		{#if $timer.taskTitle}
			<span class="text-xs text-gray-400 truncate max-w-[150px]">{$timer.taskTitle}</span>
		{/if}
		<button
			class="text-xs text-red-400 hover:text-red-300 ml-1"
			onclick={() => stopTimer()}
		>
			Stop
		</button>
	</div>
{:else if taskId && taskTitle}
	<Button
		size="sm"
		variant="ghost"
		onclick={() => startTimer(taskId!, taskTitle!)}
	>
		<svg class="h-4 w-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
			<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z" />
			<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
		</svg>
		Start timer
	</Button>
{/if}
