<script lang="ts">
	import Avatar from '$lib/components/ui/Avatar.svelte';
	import { formatDuration, formatDate } from '$lib/utils/dates.js';
	import { invalidateAll } from '$app/navigation';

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
		currentUserId: string;
	}

	let { entries, totalTime, currentUserId }: Props = $props();

	let editingId = $state<string | null>(null);
	let editHours = $state(0);
	let editMinutes = $state(0);
	let editDate = $state('');
	let editDescription = $state('');
	let saving = $state(false);
	let deletingId = $state<string | null>(null);

	function startEdit(entry: TimeEntry) {
		const d = entry.duration || 0;
		editHours = Math.floor(d / 3600);
		editMinutes = Math.floor((d % 3600) / 60);
		editDate = new Date(entry.startTime).toISOString().split('T')[0];
		editDescription = entry.description || '';
		editingId = entry.id;
	}

	async function saveEdit(id: string) {
		saving = true;
		await fetch(`/api/time/${id}`, {
			method: 'PATCH',
			headers: { 'Content-Type': 'application/json' },
			body: JSON.stringify({
				hours: editHours,
				minutes: editMinutes,
				description: editDescription,
				date: editDate
			})
		});
		editingId = null;
		saving = false;
		await invalidateAll();
	}

	async function deleteEntry(id: string) {
		deletingId = id;
		await fetch(`/api/time/${id}`, { method: 'DELETE' });
		deletingId = null;
		await invalidateAll();
	}
</script>

<div class="space-y-2">
	{#if entries.length === 0}
		<p class="text-xs text-gray-500 py-1">No time logged yet</p>
	{/if}

	{#each entries as entry (entry.id)}
		{#if editingId === entry.id}
			<!-- Inline edit form -->
			<div class="rounded border border-primary-500/40 bg-gray-800 p-3 space-y-2">
				<div class="flex gap-2 items-center flex-wrap">
					<div class="flex items-center gap-1">
						<input
							type="number"
							min="0"
							bind:value={editHours}
							class="w-14 rounded bg-gray-900 border border-gray-700 px-2 py-1 text-sm text-gray-200 text-center focus:border-primary-500 focus:outline-none"
						/>
						<span class="text-gray-400 text-sm">h</span>
					</div>
					<div class="flex items-center gap-1">
						<input
							type="number"
							min="0"
							max="59"
							bind:value={editMinutes}
							class="w-14 rounded bg-gray-900 border border-gray-700 px-2 py-1 text-sm text-gray-200 text-center focus:border-primary-500 focus:outline-none"
						/>
						<span class="text-gray-400 text-sm">m</span>
					</div>
					<input
						type="date"
						bind:value={editDate}
						class="flex-1 min-w-[130px] rounded bg-gray-900 border border-gray-700 px-2 py-1 text-sm text-gray-200 focus:border-primary-500 focus:outline-none"
					/>
				</div>
				<input
					type="text"
					bind:value={editDescription}
					placeholder="Description (optional)"
					class="w-full rounded bg-gray-900 border border-gray-700 px-2 py-1 text-sm text-gray-200 placeholder-gray-500 focus:border-primary-500 focus:outline-none"
				/>
				<div class="flex gap-2">
					<button
						onclick={() => saveEdit(entry.id)}
						disabled={saving}
						class="text-xs px-3 py-1.5 bg-primary-600 hover:bg-primary-700 text-white rounded disabled:opacity-50 transition-colors"
					>
						{saving ? 'Saving...' : 'Save'}
					</button>
					<button
						onclick={() => (editingId = null)}
						class="text-xs px-3 py-1.5 text-gray-400 hover:text-gray-200 transition-colors"
					>
						Cancel
					</button>
				</div>
			</div>
		{:else}
			<!-- Entry row -->
			<div class="flex items-center gap-2 text-sm group py-0.5">
				<Avatar name={entry.user.name} src={entry.user.avatar} size="sm" />
				<span class="text-gray-400 text-xs shrink-0">{entry.user.name}</span>
				<span class="font-mono text-gray-200 text-xs shrink-0">
					{entry.duration ? formatDuration(entry.duration) : '...'}
				</span>
				<span class="text-gray-500 text-xs shrink-0">{formatDate(entry.startTime)}</span>
				{#if entry.description}
					<span class="text-gray-500 text-xs truncate flex-1">{entry.description}</span>
				{:else}
					<span class="flex-1"></span>
				{/if}
				{#if entry.user.id === currentUserId}
					<button
						onclick={() => startEdit(entry)}
						class="opacity-0 group-hover:opacity-100 p-0.5 text-gray-500 hover:text-gray-300 transition-opacity"
						aria-label="Edit time entry"
					>
						<svg class="h-3.5 w-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
							<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
						</svg>
					</button>
					<button
						onclick={() => deleteEntry(entry.id)}
						disabled={deletingId === entry.id}
						class="opacity-0 group-hover:opacity-100 p-0.5 text-gray-500 hover:text-red-400 transition-opacity disabled:opacity-50"
						aria-label="Delete time entry"
					>
						<svg class="h-3.5 w-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
							<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
						</svg>
					</button>
				{/if}
			</div>
		{/if}
	{/each}

	{#if totalTime > 0}
		<div class="pt-1 border-t border-gray-800 flex justify-between items-center">
			<span class="text-xs text-gray-500">Total</span>
			<span class="text-xs font-mono text-gray-300">{formatDuration(totalTime)}</span>
		</div>
	{/if}
</div>
