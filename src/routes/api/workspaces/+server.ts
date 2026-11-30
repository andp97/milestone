import { json, error } from '@sveltejs/kit';
import type { RequestHandler } from './$types.js';
import { db } from '#lib/server/db.js';

// GET /api/workspaces — list workspaces for the current user
export const GET: RequestHandler = async ({ locals }) => {
	if (!locals.user) throw error(401);

	const workspaces = await db.workspace.findMany({
		where: { members: { some: { userId: locals.user.id } } },
		include: {
			members: { where: { userId: locals.user.id }, select: { role: true } },
			projects: {
				select: { id: true, name: true, slug: true, identifier: true, color: true, isPublic: true }
			}
		},
		orderBy: { createdAt: 'asc' }
	});

	return json(
		workspaces.map((w) => ({
			id: w.id,
			name: w.name,
			slug: w.slug,
			role: w.members[0]?.role ?? 'MEMBER',
			projects: w.projects
		}))
	);
};
