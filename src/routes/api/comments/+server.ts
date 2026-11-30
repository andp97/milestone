import { json, error } from '@sveltejs/kit';
import type { RequestHandler } from './$types.js';
import { db } from '#lib/server/db.js';
import { getProjectMember, canEditProject } from '#lib/server/permissions.js';

export const POST: RequestHandler = async ({ request, locals }) => {
	if (!locals.user) throw error(401);

	const body = await request.json();
	const { taskId, content, parentId } = body;

	if (!taskId || !content?.trim()) throw error(400, 'taskId and content required');

	const task = await db.task.findUnique({
		where: { id: taskId },
		include: { project: { include: { workspace: true } } }
	});
	if (!task) throw error(404);
	const { role } = await getProjectMember(locals.user.id, task.project.workspace.slug, task.project.slug);
	if (!canEditProject(role)) throw error(403);

	const comment = await db.comment.create({
		data: {
			taskId,
			userId: locals.user.id,
			content: content.trim(),
			parentId: parentId || null
		},
		include: {
			user: { select: { id: true, name: true, avatar: true } },
			reactions: true
		}
	});

	return json(comment, { status: 201 });
};
