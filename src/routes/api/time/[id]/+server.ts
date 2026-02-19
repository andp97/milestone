import { json, error } from '@sveltejs/kit';
import type { RequestHandler } from './$types.js';
import { db } from '$lib/server/db.js';

export const PATCH: RequestHandler = async ({ params, request, locals }) => {
	if (!locals.user) throw error(401);

	const entry = await db.timeEntry.findUnique({ where: { id: params.id } });
	if (!entry) throw error(404);
	if (entry.userId !== locals.user.id) throw error(403);

	const body = await request.json();
	const { hours, minutes, description, date } = body;
	const duration = Math.max(60, (Number(hours) || 0) * 3600 + (Number(minutes) || 0) * 60);

	const startTime = date ? new Date(date) : entry.startTime;
	const updated = await db.timeEntry.update({
		where: { id: params.id },
		data: {
			duration,
			startTime,
			endTime: new Date(startTime.getTime() + duration * 1000),
			description: description?.trim() || null
		}
	});

	return json(updated);
};

export const DELETE: RequestHandler = async ({ params, locals }) => {
	if (!locals.user) throw error(401);

	const entry = await db.timeEntry.findUnique({ where: { id: params.id } });
	if (!entry) throw error(404);
	if (entry.userId !== locals.user.id) throw error(403);

	await db.timeEntry.delete({ where: { id: params.id } });
	return new Response(null, { status: 204 });
};
