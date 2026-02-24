import { error } from '@sveltejs/kit';
import type { PageServerLoad } from './$types.js';
import { db } from '$lib/server/db.js';

export const load: PageServerLoad = async ({ params }) => {
	const project = await db.project.findUnique({
		where: { publicSlug: params.publicSlug },
		select: {
			id: true,
			name: true,
			color: true,
			isPublic: true,
			workspace: { select: { identifier: true } }
		}
	});

	if (!project || !project.isPublic) throw error(404, 'Board not found');

	const workspaceIdentifier = project.workspace.identifier;

	const tasks = await db.task.findMany({
		where: { projectId: project.id },
		include: {
			assignee: { select: { id: true, name: true, avatar: true } },
			labels: { include: { label: true } }
		},
		orderBy: { position: 'asc' }
	});

	const milestones = await db.milestone.findMany({
		where: { projectId: project.id, status: 'ACTIVE' },
		include: {
			_count: { select: { tasks: true } },
			tasks: { select: { status: true } }
		}
	});

	return {
		project,
		tasks: tasks.map((t) => ({ ...t, taskId: `${workspaceIdentifier}-${t.number}` })),
		milestones: milestones.map((m) => ({
			...m,
			totalTasks: m._count.tasks,
			doneTasks: m.tasks.filter((t) => t.status === 'DONE').length
		}))
	};
};
