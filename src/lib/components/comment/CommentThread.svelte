<script lang="ts">
	import CommentEditor from './CommentEditor.svelte';
	import Reaction from './Reaction.svelte';
	import Avatar from '$lib/components/ui/Avatar.svelte';
	import { renderMarkdown } from '$lib/utils/markdown.js';
	import { formatRelative } from '$lib/utils/dates.js';
	import { invalidateAll } from '$app/navigation';

	interface Props {
		taskId: string;
		comments: any[];
		userId: string;
		members: { id: string; name: string }[];
		canEdit: boolean;
	}

	let { taskId, comments, userId, members, canEdit }: Props = $props();

	let replyingTo = $state<string | null>(null);

	const REACTION_EMOJIS = ['👍', '👎', '❤️', '🎉', '😄', '🤔', '👀', '🚀'];

	async function addComment(content: string, parentId?: string) {
		await fetch('/api/comments', {
			method: 'POST',
			headers: { 'Content-Type': 'application/json' },
			body: JSON.stringify({ taskId, content, parentId })
		});
		replyingTo = null;
		await invalidateAll();
	}

	async function toggleReaction(commentId: string, emoji: string) {
		await fetch(`/api/comments/${commentId}/reactions`, {
			method: 'POST',
			headers: { 'Content-Type': 'application/json' },
			body: JSON.stringify({ emoji })
		});
		await invalidateAll();
	}

	function groupReactions(reactions: any[]) {
		const map = new Map<string, { count: number; reacted: boolean }>();
		for (const r of reactions) {
			const existing = map.get(r.emoji) || { count: 0, reacted: false };
			existing.count++;
			if (r.userId === userId) existing.reacted = true;
			map.set(r.emoji, existing);
		}
		return Array.from(map.entries()).map(([emoji, data]) => ({ emoji, ...data }));
	}

	let showReactionPicker = $state<string | null>(null);
</script>

<div class="space-y-6">
	<h3 class="text-sm font-medium text-gray-300">Comments</h3>

	{#each comments as comment (comment.id)}
		{@const reactions = groupReactions(comment.reactions)}
		<div class="space-y-3">
			<div class="flex gap-3">
				<Avatar name={comment.user.name} src={comment.user.avatar} size="sm" />
				<div class="flex-1 min-w-0">
					<div class="flex items-center gap-2">
						<span class="text-sm font-medium text-gray-200">{comment.user.name}</span>
						<span class="text-xs text-gray-500">{formatRelative(comment.createdAt)}</span>
					</div>
					<div class="mt-1 text-sm text-gray-300 prose prose-invert prose-sm max-w-none">
						{@html renderMarkdown(comment.content)}
					</div>

					<!-- Reactions -->
					{#if reactions.length > 0}
						<div class="flex flex-wrap gap-1 mt-2">
							{#each reactions as r}
								<Reaction emoji={r.emoji} count={r.count} reacted={r.reacted} onclick={() => toggleReaction(comment.id, r.emoji)} />
							{/each}
						</div>
					{/if}

					<!-- Actions -->
					<div class="flex gap-2 mt-2">
						{#if canEdit}
						<button
							class="text-xs text-gray-500 hover:text-gray-300"
							onclick={() => (replyingTo = replyingTo === comment.id ? null : comment.id)}
						>Reply</button>
						{/if}
						<div class="relative">
							<button
								class="text-xs text-gray-500 hover:text-gray-300"
								onclick={() => (showReactionPicker = showReactionPicker === comment.id ? null : comment.id)}
							>React</button>
							{#if showReactionPicker === comment.id}
								<div class="absolute bottom-full left-0 mb-1 flex gap-1 bg-gray-800 border border-gray-700 rounded-lg p-1.5 shadow-lg z-10">
									{#each REACTION_EMOJIS as emoji}
										<button
											class="hover:bg-gray-700 rounded p-1 text-sm"
											onclick={() => { toggleReaction(comment.id, emoji); showReactionPicker = null; }}
										>{emoji}</button>
									{/each}
								</div>
							{/if}
						</div>
					</div>

					<!-- Reply form -->
					{#if replyingTo === comment.id}
						<div class="mt-3">
							<CommentEditor
								placeholder="Write a reply..."
								onsubmit={(content) => addComment(content, comment.id)}
								oncancel={() => (replyingTo = null)}
							/>
						</div>
					{/if}

					<!-- Nested replies -->
					{#if comment.replies?.length > 0}
						<div class="mt-3 ml-4 border-l-2 border-gray-800 pl-4 space-y-3">
							{#each comment.replies as reply (reply.id)}
								{@const replyReactions = groupReactions(reply.reactions)}
								<div class="flex gap-3">
									<Avatar name={reply.user.name} src={reply.user.avatar} size="sm" />
									<div class="flex-1 min-w-0">
										<div class="flex items-center gap-2">
											<span class="text-sm font-medium text-gray-200">{reply.user.name}</span>
											<span class="text-xs text-gray-500">{formatRelative(reply.createdAt)}</span>
										</div>
										<div class="mt-1 text-sm text-gray-300 prose prose-invert prose-sm max-w-none">
											{@html renderMarkdown(reply.content)}
										</div>
										{#if replyReactions.length > 0}
											<div class="flex flex-wrap gap-1 mt-2">
												{#each replyReactions as r}
													<Reaction emoji={r.emoji} count={r.count} reacted={r.reacted} onclick={() => toggleReaction(reply.id, r.emoji)} />
												{/each}
											</div>
										{/if}
									</div>
								</div>
							{/each}
						</div>
					{/if}
				</div>
			</div>
		</div>
	{/each}

	{#if comments.length === 0}
		<p class="text-sm text-gray-500">No comments yet</p>
	{/if}

	<!-- New comment -->
	{#if canEdit}
	<CommentEditor onsubmit={(content) => addComment(content)} />
	{/if}
</div>
