<script lang="ts">
	import Button from '$lib/components/ui/Button.svelte';
	import Input from '$lib/components/ui/Input.svelte';
	import { invalidateAll } from '$app/navigation';

	interface Props {
		taskId: string;
	}

	let { taskId }: Props = $props();

	let hours = $state(0);
	let minutes = $state(30);
	let description = $state('');
	let date = $state(new Date().toISOString().split('T')[0]);
	let submitting = $state(false);

	async function submit() {
		const duration = hours * 3600 + minutes * 60;
		if (duration <= 0) return;
		submitting = true;

		await fetch('/api/time', {
			method: 'POST',
			headers: { 'Content-Type': 'application/json' },
			body: JSON.stringify({ taskId, duration, description, date })
		});

		hours = 0;
		minutes = 30;
		description = '';
		submitting = false;
		await invalidateAll();
	}
</script>

<div class="space-y-3">
	<h4 class="text-sm font-medium text-gray-300">Log time</h4>
	<div class="flex gap-2">
		<div class="w-20">
			<Input type="number" min="0" bind:value={hours} placeholder="0h" />
		</div>
		<div class="w-20">
			<Input type="number" min="0" max="59" bind:value={minutes} placeholder="30m" />
		</div>
		<Input type="date" bind:value={date} />
	</div>
	<Input placeholder="Description (optional)" bind:value={description} />
	<Button size="sm" onclick={submit} loading={submitting}>Log time</Button>
</div>
