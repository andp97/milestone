<script lang="ts">
	import { enhance } from '$app/forms';
	import { page } from '$app/stores';
	import Button from '$lib/components/ui/Button.svelte';
	import Input from '$lib/components/ui/Input.svelte';
	import Select from '$lib/components/ui/Select.svelte';
	import { formatDate } from '$lib/utils/dates.js';

	let { data, form } = $props();

	const isAdmin = $derived(data.projectRole === 'ADMIN');
	const publicUrl = $derived(
		data.project.publicSlug ? `${$page.url.origin}/public/${data.project.publicSlug}` : null
	);

	let copied = $state(false);
	function copyUrl() {
		if (publicUrl) {
			navigator.clipboard.writeText(publicUrl);
			copied = true;
			setTimeout(() => (copied = false), 2000);
		}
	}
</script>

<svelte:head>
	<title>Settings - {data.project.name} - MileStone 🥌</title>
</svelte:head>

<div class="max-w-2xl mx-auto p-8 space-y-8">
	<h1 class="text-2xl font-bold text-gray-100">Project Settings</h1>

	{#if isAdmin}
		<!-- Public board -->
		<section class="space-y-4">
			<h2 class="text-lg font-semibold text-gray-200">Public Board</h2>
			<div class="flex items-center gap-4">
				<form method="POST" action="?/togglePublic" use:enhance>
					<Button variant={data.project.isPublic ? 'danger' : 'primary'} size="sm">
						{data.project.isPublic ? 'Disable' : 'Enable'} public board
					</Button>
				</form>
				{#if data.project.isPublic && publicUrl}
					<div class="flex items-center gap-2 flex-1 min-w-0">
						<code class="text-xs text-gray-400 truncate bg-gray-800 px-2 py-1 rounded flex-1">{publicUrl}</code>
						<button class="text-xs text-primary-400 hover:text-primary-300" onclick={copyUrl}>
							{copied ? 'Copied!' : 'Copy'}
						</button>
						<form method="POST" action="?/regenerateSlug" use:enhance>
							<Button variant="ghost" size="sm">Regenerate</Button>
						</form>
					</div>
				{/if}
			</div>
		</section>

		<!-- Invitations -->
		<section class="space-y-4">
			<h2 class="text-lg font-semibold text-gray-200">Invite Members</h2>
			<form method="POST" action="?/invite" use:enhance class="flex gap-3 items-end">
				<div class="flex-1">
					<Input label="Email" name="email" type="email" required placeholder="user@example.com" />
				</div>
				<div class="w-32">
					<Select label="Role" name="role">
						<option value="EDITOR">Editor</option>
						<option value="VIEWER">Viewer</option>
						<option value="ADMIN">Admin</option>
					</Select>
				</div>
				<Button type="submit">Invite</Button>
			</form>
			{#if form?.inviteError}
				<p class="text-sm text-red-400">{form.inviteError}</p>
			{/if}
			{#if form?.inviteSuccess}
				<p class="text-sm text-green-400">Invitation sent!</p>
			{/if}
		</section>

		<!-- Pending invitations -->
		{#if data.invitations.length > 0}
			<section class="space-y-4">
				<h2 class="text-lg font-semibold text-gray-200">Pending Invitations</h2>
				<div class="space-y-2">
					{#each data.invitations as inv}
						<div class="flex items-center gap-3 rounded border border-gray-800 bg-gray-900 px-4 py-3">
							<span class="text-sm text-gray-200 flex-1">{inv.email}</span>
							<span class="text-xs text-gray-500 uppercase">{inv.role}</span>
							<span class="text-xs text-gray-500">Expires {formatDate(inv.expiresAt)}</span>
							<form method="POST" action="?/removeInvitation" use:enhance>
								<input type="hidden" name="id" value={inv.id} />
								<Button variant="ghost" size="sm">Remove</Button>
							</form>
						</div>
					{/each}
				</div>
			</section>
		{/if}
	{:else}
		<p class="text-gray-400">Only project admins can manage settings.</p>
	{/if}

	<!-- Members list -->
	<section class="space-y-4">
		<h2 class="text-lg font-semibold text-gray-200">Members</h2>
		<div class="space-y-2">
			{#each data.members as member}
				<div class="flex items-center gap-3 rounded border border-gray-800 bg-gray-900 px-4 py-3">
					<span class="text-sm font-medium text-gray-200 flex-1">{member.name}</span>
					<span class="text-xs text-gray-500 uppercase">{member.role}</span>
				</div>
			{/each}
		</div>
	</section>
</div>
