import { json, error } from '@sveltejs/kit';
import type { RequestHandler } from './$types.js';
import { db } from '$lib/server/db.js';

export const POST: RequestHandler = async ({ request, locals }) => {
	if (!locals.user) throw error(401);

	const body = await request.json();
	const { taskId, content, parentId } = body;

	if (!taskId || !content?.trim()) throw error(400, 'taskId and content required');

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
