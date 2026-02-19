<script lang="ts">
	interface Props {
		emoji: string;
		count: number;
		reacted: boolean;
		onclick: () => void;
	}

	let { emoji, count, reacted, onclick }: Props = $props();
</script>

<button
	class="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs transition-colors {reacted ? 'bg-primary-600/20 border border-primary-500/30 text-primary-300' : 'bg-gray-800 border border-gray-700 text-gray-400 hover:border-gray-600'}"
	{onclick}
>
	<span>{emoji}</span>
	<span>{count}</span>
</button>
