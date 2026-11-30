<script lang="ts">
	import { enhance } from '$app/forms';
	import Button from '#lib/components/ui/Button.svelte';
	import Input from '#lib/components/ui/Input.svelte';
	import Avatar from '#lib/components/ui/Avatar.svelte';

	let { data, form } = $props();
</script>

<svelte:head>
	<title>Settings - {data.workspace.name} - MileStone 🥌</title>
</svelte:head>

<div class="max-w-2xl mx-auto p-8 space-y-8">
	<h1 class="text-2xl font-bold text-gray-100">Workspace Settings</h1>

	{#if data.isAdmin}
		<section class="space-y-4">
			<h2 class="text-lg font-semibold text-gray-200">General</h2>
			<form method="POST" action="?/updateName" use:enhance class="flex gap-3">
				<div class="flex-1">
					<Input name="name" value={data.workspaceDetail.name} />
				</div>
				<Button type="submit" variant="secondary">Save</Button>
			</form>
			{#if form?.success}
				<p class="text-sm text-green-400">Updated successfully</p>
			{/if}
		</section>
	{/if}

	<section class="space-y-4">
		<h2 class="text-lg font-semibold text-gray-200">Members</h2>
		<div class="space-y-2">
			{#each data.workspaceMembers as member}
				<div class="flex items-center gap-3 rounded border border-gray-800 bg-gray-900 px-4 py-3">
					<Avatar name={member.name} src={member.avatar} size="sm" />
					<div class="flex-1 min-w-0">
						<p class="text-sm font-medium text-gray-200 truncate">{member.name}</p>
						<p class="text-xs text-gray-500">{member.email}</p>
					</div>
					<span class="text-xs font-medium text-gray-400 uppercase">{member.role}</span>
					{#if data.isAdmin && member.role !== 'OWNER'}
						<form method="POST" action="?/removeMember" use:enhance>
							<input type="hidden" name="memberId" value={member.memberId} />
							<Button type="submit" variant="ghost" size="sm">Remove</Button>
						</form>
					{/if}
				</div>
			{/each}
		</div>
	</section>
</div>
