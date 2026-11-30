import { fail, redirect } from '@sveltejs/kit';
import type { Actions, PageServerLoad } from './$types.js';
import { db } from '#lib/server/db.js';
import { requireAuth, getWorkspaceMember } from '#lib/server/permissions.js';
import { slugify, toIdentifier } from '#lib/utils/slugify.js';
import { ProjectRole, Prisma } from '#lib/prisma.js';

export const load: PageServerLoad = async ({ params, locals }) => {
	const user = await requireAuth(locals);
	await getWorkspaceMember(user.id, params.workspace);
};

export const actions: Actions = {
	default: async ({ request, params, locals }) => {
		const user = await requireAuth(locals);
		const { workspace } = await getWorkspaceMember(user.id, params.workspace);

		const data = await request.formData();
		const name = data.get('name')?.toString().trim();
		const color = data.get('color')?.toString() || '#6366f1';

		if (!name) return fail(400, { error: 'Name is required' });

		let slug = slugify(name);
		const existing = await db.project.findUnique({
			where: { workspaceId_slug: { workspaceId: workspace.id, slug } }
		});
		if (existing) slug = `${slug}-${Date.now().toString(36)}`;

		const baseIdentifier = toIdentifier(name);
		const prefix = baseIdentifier.slice(0, Math.min(baseIdentifier.length - 1, 5));
		const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
		const candidates = [baseIdentifier, ...chars.split('').map(c => prefix + c)];

		let project;
		for (const identifier of candidates) {
			try {
				project = await db.project.create({
					data: {
						workspaceId: workspace.id,
						name,
						slug,
						identifier,
						color,
						members: {
							create: { userId: user.id, role: ProjectRole.ADMIN }
						}
					}
				});
				break;
			} catch (e) {
				if (e instanceof Prisma.PrismaClientKnownRequestError && e.code === 'P2002') {
					const target = e.meta?.target as string[] | undefined;
					if (target?.includes('identifier')) continue;
				}
				throw e;
			}
		}

		if (!project) return fail(500, { error: 'Could not generate a unique project identifier' });
		throw redirect(302, `/${params.workspace}/projects/${project.slug}/board`);
	}
};
