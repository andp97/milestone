import { json, error } from '@sveltejs/kit';
import type { RequestHandler } from './$types.js';
import { db } from '#lib/server/db.js';
import { getProjectMember } from '#lib/server/permissions.js';

// GET /api/projects/:slug/tasks?workspaceSlug=xxx
export const GET: RequestHandler = async ({ params, request, locals }) => {
	if (!locals.user) throw error(401);

	const url = new URL(request.url);
	const workspaceSlug = url.searchParams.get('workspaceSlug');
	if (!workspaceSlug) throw error(400, 'workspaceSlug query param required');

	const { project } = await getProjectMember(locals.user.id, workspaceSlug, params.id);

	const tasks = await db.task.findMany({
		where: { projectId: project.id },
		include: {
			assignee: { select: { id: true, name: true, avatar: true } },
			creator: { select: { id: true, name: true, avatar: true } },
			labels: { include: { label: true } },
			milestone: { select: { id: true, name: true } }
		},
		orderBy: { position: 'asc' }
	});

	return json(
		tasks.map((t) => ({
			...t,
			taskId: `${project.identifier}-${t.number}`,
			assigneeName: t.assignee?.name ?? null,
			creatorName: t.creator?.name ?? null,
			labelNames: t.labels.map((tl) => tl.label.name),
			milestoneName: t.milestone?.name ?? null
		}))
	);
};
