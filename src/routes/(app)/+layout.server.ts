import { redirect } from '@sveltejs/kit';
import type { LayoutServerLoad } from './$types.js';
import { db } from '$lib/server/db.js';

export const load: LayoutServerLoad = async ({ locals }) => {
	if (!locals.user) throw redirect(302, '/login');

	const workspaces = await db.workspace.findMany({
		where: { members: { some: { userId: locals.user.id } } },
		include: {
			members: { where: { userId: locals.user.id }, select: { role: true } }
		},
		orderBy: { createdAt: 'asc' }
	});

	return {
		user: locals.user,
		workspaces: workspaces.map((w) => ({
			id: w.id,
			name: w.name,
			slug: w.slug,
			role: w.members[0]?.role
		}))
	};
};
