<script lang="ts">
	import { enhance } from '$app/forms';
	import Button from '#lib/components/ui/Button.svelte';
	import Input from '#lib/components/ui/Input.svelte';

	let { data, form } = $props();
	let loading = $state(false);
</script>

<svelte:head>
	<title>Reset Password - MileStone 🥌</title>
</svelte:head>

<div class="min-h-screen flex items-center justify-center px-4">
	<div class="w-full max-w-sm space-y-8">
		<div class="text-center">
			<div class="flex items-center justify-center gap-2">
				<span class="text-4xl leading-none">🥌</span>
				<span class="text-2xl font-bold text-gray-100">MileStone</span>
			</div>
			<p class="mt-1 mb-6 text-sm italic text-primary-400">Hit every milestone.</p>
			<h1 class="text-xl font-semibold text-gray-100">Set new password</h1>
			{#if data.valid}
				<p class="mt-1 text-sm text-gray-400">For <span class="text-gray-300">{data.email}</span></p>
			{/if}
		</div>

		{#if !data.valid}
			<div class="rounded bg-red-500/10 border border-red-500/20 px-4 py-4 text-sm text-red-400 text-center space-y-1">
				<p class="font-medium">Link expired or invalid</p>
				<p class="text-red-500">This reset link has expired or already been used.</p>
			</div>
			<p class="text-center text-sm text-gray-400">
				<a href="/forgot-password" class="text-primary-400 hover:text-primary-300">Request a new link</a>
			</p>
		{:else}
			<form method="POST" use:enhance={() => { loading = true; return async ({ update }) => { loading = false; await update(); }; }} class="space-y-4">
				{#if form?.error}
					<div class="rounded bg-red-500/10 border border-red-500/20 px-4 py-3 text-sm text-red-400">
						{form.error}
					</div>
				{/if}

				<Input label="New password" name="password" type="password" required autocomplete="new-password" placeholder="At least 8 characters" autofocus />
				<Input label="Confirm password" name="confirmPassword" type="password" required autocomplete="new-password" />

				<Button type="submit" class="w-full" {loading}>Set new password</Button>
			</form>
		{/if}
	</div>
</div>
