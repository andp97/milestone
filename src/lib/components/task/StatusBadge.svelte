<script lang="ts">
	import { STATUS_COLORS, TASK_STATUS_LABELS } from '$lib/utils/constants.js';

	interface Props {
		status: string;
	}

	let { status }: Props = $props();
</script>

<span
	class="inline-flex items-center gap-1.5 text-xs font-medium"
	style="color: {STATUS_COLORS[status] || '#94a3b8'}"
>
	<span class="h-2 w-2 rounded-full" style="background-color: {STATUS_COLORS[status] || '#94a3b8'}"></span>
	{TASK_STATUS_LABELS[status] || status}
</span>
