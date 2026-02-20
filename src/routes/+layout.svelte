<script lang="ts">
	import '../app.css';

	let { children } = $props();
</script>

<svelte:head>
	<title>MileStone 🥌</title>
</svelte:head>

{@render children()}
