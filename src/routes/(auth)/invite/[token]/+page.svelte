<script lang="ts">
	import { enhance } from '$app/forms';
	import Button from '#lib/components/ui/Button.svelte';
	import Input from '#lib/components/ui/Input.svelte';
	import type { PageData } from './$types.js';

	let { data, form }: { data: PageData; form: { error: string; name?: string } | null } = $props();
</script>

<svelte:head>
	<title>Accept Invitation - MileStone 🥌</title>
</svelte:head>

<div class="min-h-screen flex items-center justify-center px-4">
	<div class="w-full max-w-sm space-y-8">
		<div class="text-center">
			<h1 class="text-2xl font-bold text-gray-100">You've been invited!</h1>
			<p class="mt-2 text-sm text-gray-400">
				Join <strong class="text-gray-200">{data.invitation.projectName}</strong> as {data.invitation.role.toLowerCase()}
			</p>
		</div>

		{#if form?.error}
			<div class="rounded bg-red-500/10 border border-red-500/20 px-4 py-3 text-sm text-red-400">{form.error}</div>
		{/if}

		{#if data.isLoggedIn}
			<div class="space-y-4">
				<p class="text-sm text-gray-300">
					Signed in as <strong>{data.loggedInEmail}</strong>
				</p>
				<form method="POST" action="?/accept" use:enhance>
					<Button type="submit" class="w-full">Accept Invitation</Button>
				</form>
			</div>
		{:else}
			<div class="space-y-4">
				<p class="text-sm text-gray-400">
					Create an account for <strong class="text-gray-200">{data.invitation.email}</strong>
				</p>
				<form method="POST" action="?/register" use:enhance class="space-y-4">
					<Input label="Name" name="name" required {...form?.name ? { value: form.name } : {}} />
					<Input label="Password" name="password" type="password" required placeholder="At least 8 characters" />
					<Button type="submit" class="w-full">Create Account & Join</Button>
				</form>
				<p class="text-center text-sm text-gray-400">
					Already have an account? <a href="/login" class="text-primary-400 hover:text-primary-300">Sign in first</a>, then revisit this link.
				</p>
			</div>
		{/if}
	</div>
</div>
