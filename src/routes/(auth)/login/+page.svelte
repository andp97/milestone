<script lang="ts">
	import { enhance } from '$app/forms';
	import Button from '#lib/components/ui/Button.svelte';
	import Input from '#lib/components/ui/Input.svelte';

	let { form } = $props();
	let loading = $state(false);
</script>

<svelte:head>
	<title>Login - MileStone 🥌</title>
</svelte:head>

<div class="min-h-screen flex items-center justify-center px-4">
	<div class="w-full max-w-sm space-y-8">
		<div class="text-center">
			<div class="flex items-center justify-center gap-2">
				<span class="text-4xl leading-none">🥌</span>
				<span class="text-2xl font-bold text-gray-100">MileStone</span>
			</div>
			<p class="mt-1 mb-6 text-sm italic text-primary-400">Hit every milestone.</p>
			<h1 class="text-xl font-semibold text-gray-100">Welcome back</h1>
			<p class="mt-1 text-sm text-gray-400">Sign in to your account</p>
		</div>

		<form method="POST" use:enhance={() => { loading = true; return async ({ update }) => { loading = false; await update(); }; }} class="space-y-4">
			{#if form?.error}
				<div class="rounded bg-red-500/10 border border-red-500/20 px-4 py-3 text-sm text-red-400">
					{form.error}
				</div>
			{/if}

			<Input label="Email" name="email" type="email" required autocomplete="email" {...form?.email ? { value: form.email } : {}} autofocus />
			<Input label="Password" name="password" type="password" required autocomplete="current-password" />

			<div class="text-right -mt-2">
				<a href="/forgot-password" class="text-xs text-gray-500 hover:text-gray-300 transition-colors">Forgot password?</a>
			</div>

			<Button type="submit" class="w-full" {loading}>Sign in</Button>
		</form>

		<p class="text-center text-sm text-gray-400">
			Don't have an account? <a href="/register" class="text-primary-400 hover:text-primary-300">Register</a>
		</p>
	</div>
</div>
