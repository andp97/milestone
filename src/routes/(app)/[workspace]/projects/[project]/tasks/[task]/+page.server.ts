import { error } from '@sveltejs/kit';
import type { PageServerLoad } from './$types.js';
import { db } from '$lib/server/db.js';

export const load: PageServerLoad = async ({ params, parent }) => {
	const { project, workspaceIdentifier } = await parent();

	const task = await db.task.findUnique({
		where: { id: params.task },
		include: {
			assignee: { select: { id: true, name: true, avatar: true } },
			creator: { select: { id: true, name: true, avatar: true } },
			labels: { include: { label: true } },
			milestone: { select: { id: true, name: true } },
			statusChanges: { orderBy: { changedAt: 'asc' } },
			comments: {
				where: { parentId: null },
				include: {
					user: { select: { id: true, name: true, avatar: true } },
					reactions: true,
					replies: {
						include: {
							user: { select: { id: true, name: true, avatar: true } },
							reactions: true,
							replies: {
								include: {
									user: { select: { id: true, name: true, avatar: true } },
									reactions: true
								}
							}
						},
						orderBy: { createdAt: 'asc' }
					}
				},
				orderBy: { createdAt: 'asc' }
			},
			timeEntries: {
				include: {
					user: { select: { id: true, name: true, avatar: true } }
				},
				orderBy: { startTime: 'desc' }
			}
		}
	});

	if (!task || task.projectId !== project.id) throw error(404, 'Task not found');

	// Time summary
	const totalTime = task.timeEntries.reduce((sum, te) => sum + (te.duration || 0), 0);

	return { task: { ...task, taskId: `${workspaceIdentifier}-${task.number}` }, totalTime };
};
