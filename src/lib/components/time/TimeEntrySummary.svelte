<script lang="ts">
	import Avatar from '$lib/components/ui/Avatar.svelte';
	import { formatDuration, formatDate } from '$lib/utils/dates.js';

	interface TimeEntry {
		id: string;
		startTime: string | Date;
		duration: number | null;
		description: string | null;
		user: { id: string; name: string; avatar: string | null };
	}

	interface Props {
		entries: TimeEntry[];
		totalTime: number;
	}

	let { entries, totalTime }: Props = $props();
</script>

<div class="space-y-3">
	<div class="flex items-center justify-between">
		<h4 class="text-sm font-medium text-gray-300">Time entries</h4>
		<span class="text-sm font-mono text-gray-400">Total: {formatDuration(totalTime)}</span>
	</div>

	{#each entries as entry (entry.id)}
		<div class="flex items-center gap-3 text-sm">
			<Avatar name={entry.user.name} src={entry.user.avatar} size="sm" />
			<span class="text-gray-300">{entry.user.name}</span>
			<span class="font-mono text-gray-400">{entry.duration ? formatDuration(entry.duration) : '...'}</span>
			<span class="text-gray-500 text-xs">{formatDate(entry.startTime)}</span>
			{#if entry.description}
				<span class="text-gray-500 text-xs truncate">{entry.description}</span>
			{/if}
		</div>
	{/each}

	{#if entries.length === 0}
		<p class="text-sm text-gray-500">No time entries yet</p>
	{/if}
</div>
