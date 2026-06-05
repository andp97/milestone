<script lang="ts">
	import TaskDetailPanel from '$lib/components/task/TaskDetailPanel.svelte';
	import CommentThread from '$lib/components/comment/CommentThread.svelte';
	import { invalidateAll } from '$app/navigation';

	let { data } = $props();

	const canEdit = $derived(data.projectRole === 'ADMIN' || data.projectRole === 'EDITOR');

	async function handleUpdate(field: string, value: any) {
		await fetch(`/api/tasks/${data.task.id}`, {
			method: 'PATCH',
			headers: { 'Content-Type': 'application/json' },
			body: JSON.stringify({ [field]: value })
		});
		await invalidateAll();
	}
</script>

<svelte:head>
	<title>{data.task.title} - {data.project.name} - MileStone 🥌</title>
</svelte:head>

<div class="p-4 sm:p-6 max-w-5xl mx-auto">
	<TaskDetailPanel
		task={data.task}
		members={data.members}
		milestones={data.milestones}
		labels={data.labels}
		timeEntries={data.task.timeEntries}
		totalTime={data.totalTime}
		currentUserId={data.user.id}
		{canEdit}
		onupdate={handleUpdate}
	>
		<!-- Comments section -->
		<CommentThread
			taskId={data.task.id}
			comments={data.task.comments}
			userId={data.user.id}
			members={data.members}
			{canEdit}
		/>
	</TaskDetailPanel>
</div>
