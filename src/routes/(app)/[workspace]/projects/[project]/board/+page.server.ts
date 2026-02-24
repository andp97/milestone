import type { PageServerLoad } from './$types.js';
import { db } from '$lib/server/db.js';

export const load: PageServerLoad = async ({ parent }) => {
	const { project, workspaceIdentifier } = await parent();

	const tasks = await db.task.findMany({
		where: { projectId: project.id },
		include: {
			assignee: { select: { id: true, name: true, avatar: true } },
			labels: { include: { label: true } }
		},
		orderBy: { position: 'asc' }
	});

	return { tasks: tasks.map((t) => ({ ...t, taskId: `${workspaceIdentifier}-${t.number}` })) };
};
