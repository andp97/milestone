<script lang="ts">
	import { enhance } from '$app/forms';
	import Button from '$lib/components/ui/Button.svelte';
	import Input from '$lib/components/ui/Input.svelte';
	import Turnstile from '$lib/components/ui/Turnstile.svelte';

	let { form } = $props();
	let loading = $state(false);
</script>

<svelte:head>
	<title>Forgot Password - MileStone 🥌</title>
</svelte:head>

<div class="min-h-screen flex items-center justify-center px-4">
	<div class="w-full max-w-sm space-y-8">
		<div class="text-center">
			<div class="flex items-center justify-center gap-2">
				<span class="text-4xl leading-none">🥌</span>
				<span class="text-2xl font-bold text-gray-100">MileStone</span>
			</div>
			<p class="mt-1 mb-6 text-sm italic text-primary-400">Hit every milestone.</p>
			<h1 class="text-xl font-semibold text-gray-100">Reset your password</h1>
			<p class="mt-1 text-sm text-gray-400">Enter your email to receive a reset link</p>
		</div>

		{#if form?.sent}
			<div class="rounded bg-green-500/10 border border-green-500/20 px-4 py-4 text-sm text-green-400 text-center space-y-1">
				<p class="font-medium">Check your inbox</p>
				<p class="text-green-500">If that email is registered, a reset link is on its way.</p>
			</div>
		{:else}
			<form method="POST" use:enhance={() => { loading = true; return async ({ update }) => { loading = false; await update(); }; }} class="space-y-4">
				{#if form?.error}
					<div class="rounded bg-red-500/10 border border-red-500/20 px-4 py-3 text-sm text-red-400">
						{form.error}
					</div>
				{/if}

				<Input label="Email" name="email" type="email" required autocomplete="email" autofocus />

				<Turnstile theme="dark" />

				<Button type="submit" class="w-full" {loading}>Send reset link</Button>
			</form>
		{/if}

		<p class="text-center text-sm text-gray-400">
			<a href="/login" class="text-primary-400 hover:text-primary-300">Back to login</a>
		</p>
	</div>
</div>
