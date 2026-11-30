import { json, error } from '@sveltejs/kit';
import type { RequestHandler } from './$types.js';
import { db } from '#lib/server/db.js';
import { getProjectMember, canEditProject } from '#lib/server/permissions.js';

// Manual time entry
export const POST: RequestHandler = async ({ request, locals }) => {
	if (!locals.user) throw error(401);

	const body = await request.json();
	const { taskId, duration, description, date } = body;

	if (!taskId || !duration) throw error(400, 'taskId and duration required');

	const task = await db.task.findUnique({
		where: { id: taskId },
		include: { project: { include: { workspace: true } } }
	});
	if (!task) throw error(404);
	const { role } = await getProjectMember(locals.user.id, task.project.workspace.slug, task.project.slug);
	if (!canEditProject(role)) throw error(403);

	const startTime = date ? new Date(date) : new Date();

	const entry = await db.timeEntry.create({
		data: {
			taskId,
			userId: locals.user.id,
			startTime,
			endTime: new Date(startTime.getTime() + duration * 1000),
			duration,
			description: description || null
		}
	});

	return json(entry, { status: 201 });
};

// Get active timer
export const GET: RequestHandler = async ({ locals }) => {
	if (!locals.user) throw error(401);

	const active = await db.timeEntry.findFirst({
		where: { userId: locals.user.id, endTime: null },
		include: { task: { select: { id: true, title: true } } }
	});

	return json(active);
};
