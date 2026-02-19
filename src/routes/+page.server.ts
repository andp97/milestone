import { redirect } from '@sveltejs/kit';
import type { PageServerLoad } from './$types.js';
import { db } from '$lib/server/db.js';

export const load: PageServerLoad = async ({ locals }) => {
	if (!locals.user) throw redirect(302, '/login');

	// Redirect to first workspace the user belongs to
	const membership = await db.workspaceMember.findFirst({
		where: { userId: locals.user.id },
		include: { workspace: true },
		orderBy: { createdAt: 'asc' }
	});

	if (membership) {
		throw redirect(302, `/${membership.workspace.slug}`);
	}

	// No workspaces yet, redirect to create one
	throw redirect(302, '/new-workspace');
};
