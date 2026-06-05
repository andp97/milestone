import { json, error } from '@sveltejs/kit';
import type { RequestHandler } from './$types.js';
import { db } from '$lib/server/db.js';
import { getProjectMember, canEditProject } from '$lib/server/permissions.js';

export const POST: RequestHandler = async ({ request, locals }) => {
	if (!locals.user) throw error(401);

	const body = await request.json();
	const { projectId, title, description, status, priority, assigneeId, milestoneId } = body;

	if (!projectId || !title) throw error(400, 'projectId and title required');

	const project = await db.project.findUnique({
		where: { id: projectId },
		include: { workspace: true }
	});
	if (!project) throw error(404);
	const { role } = await getProjectMember(locals.user.id, project.workspace.slug, project.slug);
	if (!canEditProject(role)) throw error(403);

	// Get max position for this status
	const lastTask = await db.task.findFirst({
		where: { projectId, status: status || 'BACKLOG' },
		orderBy: { position: 'desc' }
	});
	const position = (lastTask?.position ?? 0) + 1000;

	// Get next sequential number for this project
	const last = await db.task.aggregate({
		where: { projectId },
		_max: { number: true }
	});
	const number = (last._max.number ?? 0) + 1;

	const task = await db.task.create({
		data: {
			projectId,
			workspaceId: project.workspaceId,
			number,
			title,
			description: description || null,
			status: status || 'BACKLOG',
			priority: priority || 'NONE',
			assigneeId: assigneeId || null,
			milestoneId: milestoneId || null,
			creatorId: locals.user.id,
			position
		},
		include: {
			assignee: { select: { id: true, name: true, avatar: true } },
			creator: { select: { id: true, name: true, avatar: true } },
			labels: { include: { label: true } }
		}
	});

	// Record initial status change
	await db.statusChange.create({
		data: {
			taskId: task.id,
			fromStatus: 'BACKLOG',
			toStatus: task.status
		}
	});

	return json(task, { status: 201 });
};
