<script lang="ts">
	import KanbanBoard from '$lib/components/board/KanbanBoard.svelte';
	import Dialog from '$lib/components/ui/Dialog.svelte';
	import Button from '$lib/components/ui/Button.svelte';
	import Input from '$lib/components/ui/Input.svelte';
	import { invalidateAll } from '$app/navigation';

	let { data } = $props();

	let tasks = $state(data.tasks);
	$effect(() => { tasks = data.tasks; });

	const canEdit = $derived(data.projectRole === 'ADMIN' || data.projectRole === 'EDITOR');

	let showCreateDialog = $state(false);
	let createStatus = $state('BACKLOG');
	let creating = $state(false);

	async function handleMove(taskId: string, newStatus: string, newPosition: number) {
		// Optimistic update
		const previous = tasks;
		tasks = tasks.map((t) =>
			t.id === taskId ? { ...t, status: newStatus as typeof t.status, position: newPosition } : t
		);

		const res = await fetch(`/api/tasks/${taskId}`, {
			method: 'PATCH',
			headers: { 'Content-Type': 'application/json' },
			body: JSON.stringify({ status: newStatus, position: newPosition })
		});
		if (!res.ok) tasks = previous;
	}

	function handleCreateOpen(status: string) {
		createStatus = status;
		showCreateDialog = true;
	}

	function handleKeydown(e: KeyboardEvent) {
		const tag = (e.target as HTMLElement).tagName;
		if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || (e.target as HTMLElement).isContentEditable) return;
		if (e.key === 't' && !e.metaKey && !e.ctrlKey) {
			e.preventDefault();
			handleCreateOpen('BACKLOG');
		}
	}

	async function handleCreate(e: SubmitEvent) {
		e.preventDefault();
		const fd = new FormData(e.currentTarget as HTMLFormElement);
		const title = fd.get('title')?.toString().trim();
		if (!title) return;
		creating = true;

		const res = await fetch('/api/tasks', {
			method: 'POST',
			headers: { 'Content-Type': 'application/json' },
			body: JSON.stringify({
				projectId: data.project.id,
				title,
				status: createStatus
			})
		});

		if (res.ok) {
			showCreateDialog = false;
			await invalidateAll();
		}
		creating = false;
	}
</script>

<svelte:window onkeydown={handleKeydown} />

<svelte:head>
	<title>Board - {data.project.name} - MileStone 🥌</title>
</svelte:head>

<KanbanBoard
	{tasks}
	workspaceSlug={data.workspace.slug}
	projectSlug={data.project.slug}
	{canEdit}
	onmove={handleMove}
	oncreate={handleCreateOpen}
/>

<Dialog bind:open={showCreateDialog} onclose={() => {}} title="New Task">
	<form onsubmit={handleCreate} class="space-y-4">
		<Input
			label="Title"
			name="title"
			placeholder="Task title..."
			autofocus
		/>
		<div class="flex justify-end gap-2">
			<Button type="button" variant="secondary" onclick={() => (showCreateDialog = false)}>Cancel</Button>
			<Button type="submit" loading={creating}>Create</Button>
		</div>
	</form>
</Dialog>
