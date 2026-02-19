import { fail, redirect } from '@sveltejs/kit';
import type { Actions, PageServerLoad } from './$types.js';
import { db } from '$lib/server/db.js';
import { requireAuth } from '$lib/server/permissions.js';
import { slugify } from '$lib/utils/slugify.js';
import { WorkspaceRole } from '@prisma/client';

export const load: PageServerLoad = async ({ locals }) => {
	await requireAuth(locals);
};

export const actions: Actions = {
	default: async ({ request, locals }) => {
		const user = await requireAuth(locals);
		const data = await request.formData();
		const name = data.get('name')?.toString().trim();

		if (!name) return fail(400, { error: 'Name is required' });

		let slug = slugify(name);
		const existing = await db.workspace.findUnique({ where: { slug } });
		if (existing) slug = `${slug}-${Date.now().toString(36)}`;

		const workspace = await db.workspace.create({
			data: {
				name,
				slug,
				members: {
					create: { userId: user.id, role: WorkspaceRole.OWNER }
				}
			}
		});

		throw redirect(302, `/${workspace.slug}`);
	}
};
