<script lang="ts">
	import { enhance } from '$app/forms';
	import Button from '#lib/components/ui/Button.svelte';
	import Input from '#lib/components/ui/Input.svelte';

	let { form } = $props();
	let loading = $state(false);
	let color = $state('#6366f1');

	const presetColors = ['#6366f1', '#ec4899', '#f59e0b', '#22c55e', '#06b6d4', '#8b5cf6', '#ef4444', '#f97316'];
</script>

<svelte:head>
	<title>New Project - MileStone 🥌</title>
</svelte:head>

<div class="max-w-md mx-auto p-8">
	<h1 class="text-2xl font-bold text-gray-100 mb-6">Create a project</h1>

	<form method="POST" use:enhance={() => { loading = true; return async ({ update }) => { loading = false; await update(); }; }} class="space-y-4">
		{#if form?.error}
			<div class="rounded bg-red-500/10 border border-red-500/20 px-4 py-3 text-sm text-red-400">{form.error}</div>
		{/if}

		<Input label="Project name" name="name" type="text" required placeholder="e.g. Web App" autofocus />

		<div class="space-y-1">
			<label class="block text-sm font-medium text-gray-300" for="color">Color</label>
			<div class="flex gap-2 flex-wrap">
				{#each presetColors as c}
					<button
                        id="color"
                        title="Select color"
						type="button"
						class="h-8 w-8 rounded-full border-2 transition-all {color === c ? 'border-white scale-110' : 'border-transparent'}"
						style="background-color: {c}"
						onclick={() => (color = c)}
					></button>
				{/each}
			</div>
			<input type="hidden" name="color" value={color} />
		</div>

		<Button type="submit" class="w-full" {loading}>Create project</Button>
	</form>
</div>
