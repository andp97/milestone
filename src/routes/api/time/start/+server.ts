import { json, error } from '@sveltejs/kit';
import type { RequestHandler } from './$types.js';
import { db } from '$lib/server/db.js';

export const POST: RequestHandler = async ({ request, locals }) => {
	if (!locals.user) throw error(401);

	const body = await request.json();
	const { taskId, description } = body;

	if (!taskId) throw error(400, 'taskId required');

	// Stop any existing active timer
	const active = await db.timeEntry.findFirst({
		where: { userId: locals.user.id, endTime: null }
	});

	if (active) {
		const duration = Math.floor((Date.now() - active.startTime.getTime()) / 1000);
		await db.timeEntry.update({
			where: { id: active.id },
			data: { endTime: new Date(), duration }
		});
	}

	const entry = await db.timeEntry.create({
		data: {
			taskId,
			userId: locals.user.id,
			startTime: new Date(),
			description: description || null
		}
	});

	return json(entry, { status: 201 });
};
