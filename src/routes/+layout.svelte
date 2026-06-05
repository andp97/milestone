<script lang="ts">
	import '../app.css';
	import { page } from '$app/state';

	let { children } = $props();

	const title = 'MileStone — Hit every milestone.';
	const description =
		'Self-hosted project management for focused teams. Track tasks, milestones, and time across projects, with a public shareable board and real-time updates.';

	const canonical = $derived(page.url.origin + page.url.pathname);
	const ogImage = $derived(new URL('/og.png', page.url.origin).href);
</script>

<svelte:head>
	<title>{title}</title>
	<meta name="description" content={description} />
	<link rel="canonical" href={canonical} />

	<meta property="og:type" content="website" />
	<meta property="og:site_name" content="MileStone" />
	<meta property="og:title" content={title} />
	<meta property="og:description" content={description} />
	<meta property="og:url" content={canonical} />
	<meta property="og:image" content={ogImage} />
	<meta property="og:image:width" content="1200" />
	<meta property="og:image:height" content="630" />
	<meta property="og:image:alt" content="MileStone — Hit every milestone." />

	<meta name="twitter:card" content="summary_large_image" />
	<meta name="twitter:title" content={title} />
	<meta name="twitter:description" content={description} />
	<meta name="twitter:image" content={ogImage} />
</svelte:head>

{@render children()}
