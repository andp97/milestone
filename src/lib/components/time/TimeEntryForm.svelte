<script lang="ts">
	import { invalidateAll } from '$app/navigation';

	interface Props {
		taskId: string;
		onlogged?: () => void;
	}

	let { taskId, onlogged }: Props = $props();

	let submitting = $state(false);
	const today = new Date().toISOString().split('T')[0];

	async function submit(e: SubmitEvent) {
		e.preventDefault();
		const fd = new FormData(e.currentTarget as HTMLFormElement);
		const hours = Number(fd.get('hours')) || 0;
		const minutes = Number(fd.get('minutes')) || 0;
		const duration = hours * 3600 + minutes * 60;
		if (duration <= 0) return;

		submitting = true;
		await fetch('/api/time', {
			method: 'POST',
			headers: { 'Content-Type': 'application/json' },
			body: JSON.stringify({
				taskId,
				duration,
				description: fd.get('description')?.toString().trim() || null,
				date: fd.get('date')?.toString()
			})
		});

		(e.currentTarget as HTMLFormElement).reset();
		submitting = false;
		onlogged?.();
		await invalidateAll();
	}
</script>

<form onsubmit={submit} class="space-y-2 rounded border border-gray-700 bg-gray-800/50 p-3">
	<div class="flex gap-2 items-center flex-wrap">
		<div class="flex items-center gap-1">
			<input
				name="hours"
				type="number"
				min="0"
				value="0"
				placeholder="0"
				class="w-14 rounded bg-gray-900 border border-gray-700 px-2 py-1 text-sm text-gray-200 text-center focus:border-primary-500 focus:outline-none"
			/>
			<span class="text-gray-400 text-sm">h</span>
		</div>
		<div class="flex items-center gap-1">
			<input
				name="minutes"
				type="number"
				min="0"
				max="59"
				value="30"
				placeholder="30"
				class="w-14 rounded bg-gray-900 border border-gray-700 px-2 py-1 text-sm text-gray-200 text-center focus:border-primary-500 focus:outline-none"
			/>
			<span class="text-gray-400 text-sm">m</span>
		</div>
		<input
			name="date"
			type="date"
			value={today}
			class="flex-1 min-w-[130px] rounded bg-gray-900 border border-gray-700 px-2 py-1 text-sm text-gray-200 focus:border-primary-500 focus:outline-none"
		/>
	</div>
	<input
		name="description"
		type="text"
		placeholder="Description (optional)"
		class="w-full rounded bg-gray-900 border border-gray-700 px-2 py-1 text-sm text-gray-200 placeholder-gray-500 focus:border-primary-500 focus:outline-none"
	/>
	<button
		type="submit"
		disabled={submitting}
		class="text-xs px-3 py-1.5 bg-primary-600 hover:bg-primary-700 text-white rounded disabled:opacity-50 transition-colors"
	>
		{submitting ? 'Logging...' : 'Log time'}
	</button>
</form>
