<script lang="ts">
	import { onMount } from 'svelte';
	import { PUBLIC_TURNSTILE_SITE_KEY } from '$app/env/public';

	interface Props {
		/** Widget colour theme. */
		theme?: 'auto' | 'light' | 'dark';
	}

	let { theme = 'auto' }: Props = $props();

	const siteKey = PUBLIC_TURNSTILE_SITE_KEY;
	const SCRIPT_SRC = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';

	// Minimal shape of the global Turnstile API we use (explicit rendering).
	type TurnstileApi = {
		render: (el: HTMLElement, opts: Record<string, unknown>) => string;
		remove: (id: string) => void;
	};

	let container: HTMLDivElement | undefined = $state();
	let widgetId: string | undefined;

	function loadScript(): Promise<void> {
		return new Promise((resolve, reject) => {
			const w = window as unknown as { turnstile?: TurnstileApi };
			if (w.turnstile) return resolve();

			const existing = document.querySelector<HTMLScriptElement>(`script[src="${SCRIPT_SRC}"]`);
			if (existing) {
				existing.addEventListener('load', () => resolve());
				existing.addEventListener('error', () => reject(new Error('Turnstile script failed')));
				return;
			}

			const script = document.createElement('script');
			script.src = SCRIPT_SRC;
			script.async = true;
			script.defer = true;
			script.onload = () => resolve();
			script.onerror = () => reject(new Error('Turnstile script failed'));
			document.head.appendChild(script);
		});
	}

	onMount(() => {
		if (!siteKey) return;
		let cancelled = false;

		loadScript()
			.then(() => {
				if (cancelled || !container) return;
				const w = window as unknown as { turnstile?: TurnstileApi };
				widgetId = w.turnstile?.render(container, { sitekey: siteKey, theme });
			})
			.catch((e) => console.error(e));

		return () => {
			cancelled = true;
			const w = window as unknown as { turnstile?: TurnstileApi };
			if (widgetId && w.turnstile) w.turnstile.remove(widgetId);
		};
	});
</script>

{#if siteKey}
	<div bind:this={container} class="cf-turnstile flex justify-center"></div>
{/if}
