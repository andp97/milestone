<script lang="ts">
	import { enhance } from '$app/forms';
	import Button from '#lib/components/ui/Button.svelte';
	import Input from '#lib/components/ui/Input.svelte';

	let { form } = $props();
	let loading = $state(false);
</script>

<svelte:head>
	<title>Create Workspace - MileStone 🥌</title>
</svelte:head>

<div class="min-h-screen flex items-center justify-center px-4">
	<div class="w-full max-w-sm space-y-8">
		<div class="text-center">
			<h1 class="text-2xl font-bold text-gray-100">Create a workspace</h1>
			<p class="mt-2 text-sm text-gray-400">Workspaces are where your team organizes projects</p>
		</div>

		<form method="POST" use:enhance={() => { loading = true; return async ({ update }) => { loading = false; await update(); }; }} class="space-y-4">
			{#if form?.error}
				<div class="rounded bg-red-500/10 border border-red-500/20 px-4 py-3 text-sm text-red-400">
					{form.error}
				</div>
			{/if}

			<Input label="Workspace name" name="name" type="text" required placeholder="e.g. My Team" autofocus />

			<Button type="submit" class="w-full" {loading}>Create workspace</Button>
		</form>
	</div>
</div>
