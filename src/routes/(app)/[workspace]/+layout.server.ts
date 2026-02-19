import type { LayoutServerLoad } from './$types.js';
import { requireAuth, getWorkspaceMember } from '$lib/server/permissions.js';
import { db } from '$lib/server/db.js';
import { WorkspaceRole } from '@prisma/client';

export const load: LayoutServerLoad = async ({ params, locals }) => {
	const user = await requireAuth(locals);
	const { workspace, member } = await getWorkspaceMember(user.id, params.workspace);

	const projects = await db.project.findMany({
		where: {
			workspaceId: workspace.id,
			OR: [
				{ members: { some: { userId: user.id } } },
				// Workspace admins/owners see all projects
				...(member.role === WorkspaceRole.OWNER || member.role === WorkspaceRole.ADMIN
					? [{ workspaceId: workspace.id }]
					: [])
			]
		},
		orderBy: { name: 'asc' },
		select: { id: true, name: true, slug: true, color: true }
	});

	return {
		workspace: { id: workspace.id, name: workspace.name, slug: workspace.slug },
		workspaceRole: member.role,
		projects
	};
};
