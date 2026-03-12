import { json, error } from '@sveltejs/kit';
import type { RequestHandler } from './$types.js';
import { db } from '$lib/server/db.js';
import { getProjectMember, canEditProject } from '$lib/server/permissions.js';

export const POST: RequestHandler = async ({ request, locals }) => {
	if (!locals.user) throw error(401);

	const body = await request.json();
	const { taskId, description } = body;

	if (!taskId) throw error(400, 'taskId required');

	const task = await db.task.findUnique({
		where: { id: taskId },
		include: { project: { include: { workspace: true } } }
	});
	if (!task) throw error(404);
	const { role } = await getProjectMember(locals.user.id, task.project.workspace.slug, task.project.slug);
	if (!canEditProject(role)) throw error(403);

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
