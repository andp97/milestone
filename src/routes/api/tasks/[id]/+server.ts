import { json, error } from '@sveltejs/kit';
import type { RequestHandler } from './$types.js';
import { db } from '#lib/server/db.js';
import { getProjectMember, canEditProject } from '#lib/server/permissions.js';

export const PATCH: RequestHandler = async ({ params, request, locals }) => {
	if (!locals.user) throw error(401);

	const task = await db.task.findUnique({
		where: { id: params.id },
		include: { project: { include: { workspace: true } } }
	});
	if (!task) throw error(404);
	const { role } = await getProjectMember(locals.user.id, task.project.workspace.slug, task.project.slug);
	if (!canEditProject(role)) throw error(403);

	const body = await request.json();
	const { title, description, status, priority, assigneeId, milestoneId, position } = body;

	// Record status change if status is changing
	if (status && status !== task.status) {
		await db.statusChange.create({
			data: {
				taskId: task.id,
				fromStatus: task.status,
				toStatus: status
			}
		});
	}

	const updated = await db.task.update({
		where: { id: params.id },
		data: {
			...(title !== undefined && { title }),
			...(description !== undefined && { description }),
			...(status !== undefined && { status }),
			...(priority !== undefined && { priority }),
			...(assigneeId !== undefined && { assigneeId: assigneeId || null }),
			...(milestoneId !== undefined && { milestoneId: milestoneId || null }),
			...(position !== undefined && { position })
		},
		include: {
			assignee: { select: { id: true, name: true, avatar: true } },
			creator: { select: { id: true, name: true, avatar: true } },
			labels: { include: { label: true } }
		}
	});

	return json(updated);
};

export const DELETE: RequestHandler = async ({ params, locals }) => {
	if (!locals.user) throw error(401);

	const task = await db.task.findUnique({
		where: { id: params.id },
		include: { project: { include: { workspace: true } } }
	});
	if (!task) throw error(404);
	const { role } = await getProjectMember(locals.user.id, task.project.workspace.slug, task.project.slug);
	if (!canEditProject(role)) throw error(403);

	await db.task.delete({ where: { id: params.id } });

	return json({ success: true });
};
