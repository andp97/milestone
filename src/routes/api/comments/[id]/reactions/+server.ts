import { json, error } from '@sveltejs/kit';
import type { RequestHandler } from './$types.js';
import { db } from '$lib/server/db.js';

export const POST: RequestHandler = async ({ params, request, locals }) => {
	if (!locals.user) throw error(401);

	const body = await request.json();
	const { emoji } = body;

	if (!emoji) throw error(400, 'emoji required');

	// Toggle: remove if exists, add if not
	const existing = await db.commentReaction.findUnique({
		where: { commentId_userId_emoji: { commentId: params.id, userId: locals.user.id, emoji } }
	});

	if (existing) {
		await db.commentReaction.delete({ where: { id: existing.id } });
		return json({ action: 'removed' });
	} else {
		await db.commentReaction.create({
			data: { commentId: params.id, userId: locals.user.id, emoji }
		});
		return json({ action: 'added' });
	}
};
