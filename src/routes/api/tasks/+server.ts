import { json, error } from '@sveltejs/kit';
import type { RequestHandler } from './$types.js';
import { db } from '$lib/server/db.js';
import { WorkspaceRole } from '@prisma/client';

export const POST: RequestHandler = async ({ request, locals }) => {
	if (!locals.user) throw error(401);

	const body = await request.json();
	const { projectId, title, description, status, priority, assigneeId, milestoneId } = body;

	if (!projectId || !title) throw error(400, 'projectId and title required');

	// Verify membership
	const member = await db.projectMember.findFirst({
		where: { projectId, userId: locals.user.id }
	});
	// Also check workspace admin
	const project = await db.project.findUnique({ where: { id: projectId }, include: { workspace: { include: { members: { where: { userId: locals.user.id } } } } } });
	if (!project) throw error(404);
	const wsMember = project.workspace.members[0];
	if (!member && !(wsMember && (wsMember.role === WorkspaceRole.OWNER || wsMember.role === WorkspaceRole.ADMIN))) {
		throw error(403);
	}

	// Get max position for this status
	const lastTask = await db.task.findFirst({
		where: { projectId, status: status || 'BACKLOG' },
		orderBy: { position: 'desc' }
	});
	const position = (lastTask?.position ?? 0) + 1000;

	// Get next sequential number for this workspace
	const last = await db.task.aggregate({
		where: { workspaceId: project.workspaceId },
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
