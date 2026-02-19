import { json, error } from '@sveltejs/kit';
import type { RequestHandler } from './$types.js';
import { db } from '$lib/server/db.js';

export const POST: RequestHandler = async ({ locals }) => {
	if (!locals.user) throw error(401);

	const active = await db.timeEntry.findFirst({
		where: { userId: locals.user.id, endTime: null }
	});

	if (!active) throw error(404, 'No active timer');

	const duration = Math.floor((Date.now() - active.startTime.getTime()) / 1000);
	const entry = await db.timeEntry.update({
		where: { id: active.id },
		data: { endTime: new Date(), duration }
	});

	return json(entry);
};
