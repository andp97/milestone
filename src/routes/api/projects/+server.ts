import { json, error } from '@sveltejs/kit';
import type { RequestHandler } from './$types.js';
import { db } from '$lib/server/db.js';

// GET /api/projects?workspaceSlug=xxx
export const GET: RequestHandler = async ({ request, locals }) => {
	if (!locals.user) throw error(401);

	const url = new URL(request.url);
	const workspaceSlug = url.searchParams.get('workspaceSlug');

	if (!workspaceSlug) throw error(400, 'workspaceSlug query param required');

	const workspace = await db.workspace.findUnique({ where: { slug: workspaceSlug } });
	if (!workspace) throw error(404, 'Workspace not found');

	const member = await db.workspaceMember.findUnique({
		where: { userId_workspaceId: { userId: locals.user.id, workspaceId: workspace.id } }
	});
	if (!member) throw error(403, 'Not a member of this workspace');

	const projects = await db.project.findMany({
		where: { workspaceId: workspace.id },
		orderBy: { name: 'asc' },
		select: { id: true, name: true, slug: true, identifier: true, color: true, isPublic: true }
	});

	return json(projects);
};
