<script lang="ts">
	import { enhance } from '$app/forms';
	import MilestoneCard from '$lib/components/milestone/MilestoneCard.svelte';
	import Button from '$lib/components/ui/Button.svelte';
	import Input from '$lib/components/ui/Input.svelte';
	import Dialog from '$lib/components/ui/Dialog.svelte';

	let { data, form } = $props();
	let showCreate = $state(false);
</script>

<svelte:head>
	<title>Milestones - {data.project.name} - MileStone 🥌</title>
</svelte:head>

<div class="p-6 max-w-3xl mx-auto">
	<div class="flex items-center justify-between mb-6">
		<h2 class="text-lg font-semibold text-gray-100">Milestones</h2>
		<Button size="sm" onclick={() => (showCreate = true)}>New milestone</Button>
	</div>

	<div class="space-y-3">
		{#each data.milestonesWithProgress as ms (ms.id)}
			<MilestoneCard milestone={ms} />
		{/each}
		{#if data.milestonesWithProgress.length === 0}
			<p class="text-center text-gray-500 py-8">No milestones yet</p>
		{/if}
	</div>
</div>

<Dialog bind:open={showCreate} onclose={() => {}} title="New Milestone">
	<form method="POST" action="?/create" use:enhance={() => { return async ({ result, update }) => { if (result.type === 'success') showCreate = false; await update(); }; }} class="space-y-4">
		{#if form?.error}
			<div class="text-sm text-red-400">{form.error}</div>
		{/if}
		<Input label="Name" name="name" required autofocus />
		<div class="space-y-1">
			<label class="block text-sm font-medium text-gray-300">Description</label>
			<textarea name="description" class="w-full bg-gray-800 border border-gray-700 rounded px-3 py-2 text-sm text-gray-200 focus:border-primary-500 focus:outline-none" rows="3"></textarea>
		</div>
		<Input label="Target date" name="targetDate" type="date" />
		<div class="flex justify-end gap-2">
			<Button type="button" variant="secondary" onclick={() => (showCreate = false)}>Cancel</Button>
			<Button type="submit">Create</Button>
		</div>
	</form>
</Dialog>
