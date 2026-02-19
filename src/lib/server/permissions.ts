import { db } from './db.js';
import { error } from '@sveltejs/kit';
import { WorkspaceRole, ProjectRole } from '@prisma/client';

export async function requireAuth(locals: App.Locals) {
	if (!locals.user) throw error(401, 'Not authenticated');
	return locals.user;
}

export async function getWorkspaceMember(userId: string, workspaceSlug: string) {
	const workspace = await db.workspace.findUnique({
		where: { slug: workspaceSlug },
		include: {
			members: { where: { userId } }
		}
	});

	if (!workspace) throw error(404, 'Workspace not found');
	const member = workspace.members[0];
	if (!member) throw error(403, 'Not a workspace member');

	return { workspace, member };
}

export async function getProjectMember(userId: string, workspaceSlug: string, projectSlug: string) {
	const { workspace, member: wsMember } = await getWorkspaceMember(userId, workspaceSlug);

	const project = await db.project.findUnique({
		where: { workspaceId_slug: { workspaceId: workspace.id, slug: projectSlug } },
		include: {
			members: { where: { userId } }
		}
	});

	if (!project) throw error(404, 'Project not found');

	// Workspace owners/admins have implicit project admin access
	if (wsMember.role === WorkspaceRole.OWNER || wsMember.role === WorkspaceRole.ADMIN) {
		return { workspace, project, role: ProjectRole.ADMIN, wsMember };
	}

	const pMember = project.members[0];
	if (!pMember) throw error(403, 'Not a project member');

	return { workspace, project, role: pMember.role, wsMember };
}

export function canEditProject(role: ProjectRole): boolean {
	return role === ProjectRole.ADMIN || role === ProjectRole.EDITOR;
}

export function canAdminProject(role: ProjectRole): boolean {
	return role === ProjectRole.ADMIN;
}

export function canAdminWorkspace(role: WorkspaceRole): boolean {
	return role === WorkspaceRole.OWNER || role === WorkspaceRole.ADMIN;
}
