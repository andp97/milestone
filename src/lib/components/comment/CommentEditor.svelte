<script lang="ts">
	import Button from '$lib/components/ui/Button.svelte';

	interface Props {
		placeholder?: string;
		onsubmit: (content: string) => Promise<void>;
		oncancel?: () => void;
		autofocus?: boolean;
	}

	let { placeholder = 'Write a comment... (Markdown supported)', onsubmit, oncancel, autofocus = false }: Props = $props();

	let content = $state('');
	let submitting = $state(false);

	async function handleSubmit() {
		if (!content.trim()) return;
		submitting = true;
		await onsubmit(content.trim());
		content = '';
		submitting = false;
	}

	function handleKeydown(e: KeyboardEvent) {
		if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) {
			e.preventDefault();
			handleSubmit();
		}
		if (e.key === 'Escape' && oncancel) {
			oncancel();
		}
	}
</script>

<div class="space-y-2">
	<textarea
		class="w-full bg-gray-800 border border-gray-700 rounded px-3 py-2 text-sm text-gray-200 min-h-[80px] focus:border-primary-500 focus:outline-none resize-y"
		bind:value={content}
		{placeholder}
		onkeydown={handleKeydown}
	></textarea>
	<div class="flex justify-end gap-2">
		{#if oncancel}
			<Button size="sm" variant="ghost" onclick={oncancel}>Cancel</Button>
		{/if}
		<Button size="sm" onclick={handleSubmit} loading={submitting} disabled={!content.trim()}>
			Comment
		</Button>
	</div>
</div>
