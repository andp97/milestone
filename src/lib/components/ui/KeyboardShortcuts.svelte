<script lang="ts">
	interface Props {
		open: boolean;
	}

	let { open = $bindable() }: Props = $props();

	function handleKeydown(e: KeyboardEvent) {
		if (open && e.key === 'Escape') {
			open = false;
		}
	}

	const sections = [
		{
			title: 'Navigation',
			shortcuts: [
				{ keys: ['?'], description: 'Show keyboard shortcuts' },
				{ keys: ['Cmd', 'K'], description: 'Open command palette' },
				{ keys: ['N'], description: 'New project' },
				{ keys: ['Esc'], description: 'Close dialog / cancel' }
			]
		},
		{
			title: 'Command palette',
			shortcuts: [
				{ keys: ['↑', '↓'], description: 'Navigate results' },
				{ keys: ['Enter'], description: 'Select result' }
			]
		},
		{
			title: 'Board',
			shortcuts: [
				{ keys: ['T'], description: 'Create new task' }
			]
		},
		{
			title: 'Comments',
			shortcuts: [
				{ keys: ['Cmd', 'Enter'], description: 'Submit comment' }
			]
		},
		{
			title: 'Forms',
			shortcuts: [
				{ keys: ['Enter'], description: 'Submit / confirm' },
				{ keys: ['Tab'], description: 'Next field' },
				{ keys: ['Shift', 'Tab'], description: 'Previous field' }
			]
		}
	];
</script>

<svelte:window onkeydown={handleKeydown} />

{#if open}
	<!-- svelte-ignore a11y_no_static_element_interactions -->
	<div
		class="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm"
		onclick={() => (open = false)}
	>
		<div
			role="dialog"
			aria-modal="true"
			aria-label="Keyboard shortcuts"
			class="bg-gray-900 rounded-lg border border-gray-700 shadow-xl w-full max-w-lg mx-4 p-6"
			onclick={(e) => e.stopPropagation()}
		>
			<div class="flex items-center justify-between mb-5">
				<h2 class="text-lg font-semibold text-gray-100">Keyboard shortcuts</h2>
				<button
					onclick={() => (open = false)}
					class="text-gray-500 hover:text-gray-300 transition-colors"
					aria-label="Close"
				>
					<svg class="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
						<path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
					</svg>
				</button>
			</div>

			<div class="space-y-5">
				{#each sections as section}
					<div>
						<h3 class="text-xs font-semibold uppercase tracking-wider text-gray-500 mb-2">{section.title}</h3>
						<div class="space-y-1.5">
							{#each section.shortcuts as shortcut}
								<div class="flex items-center justify-between">
									<span class="text-sm text-gray-300">{shortcut.description}</span>
									<div class="flex items-center gap-1">
										{#each shortcut.keys as key, i}
											{#if i > 0}
												<span class="text-gray-600 text-xs">+</span>
											{/if}
											<kbd class="inline-flex items-center rounded border border-gray-700 bg-gray-800 px-1.5 py-0.5 text-xs font-medium text-gray-300">{key}</kbd>
										{/each}
									</div>
								</div>
							{/each}
						</div>
					</div>
				{/each}
			</div>
		</div>
	</div>
{/if}
