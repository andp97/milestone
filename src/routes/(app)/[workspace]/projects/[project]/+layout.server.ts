import type { LayoutServerLoad } from './$types.js';
import { requireAuth, getProjectMember } from '$lib/server/permissions.js';
import { db } from '$lib/server/db.js';

export const load: LayoutServerLoad = async ({ params, locals }) => {
	const user = await requireAuth(locals);
	const { workspace, project, role } = await getProjectMember(user.id, params.workspace, params.project);

	const members = await db.projectMember.findMany({
		where: { projectId: project.id },
		include: { user: { select: { id: true, name: true, email: true, avatar: true } } }
	});

	const milestones = await db.milestone.findMany({
		where: { projectId: project.id },
		orderBy: { createdAt: 'asc' }
	});

	const labels = await db.label.findMany({
		where: { projectId: project.id },
		orderBy: { name: 'asc' }
	});

	return {
		project: {
			id: project.id,
			name: project.name,
			slug: project.slug,
			color: project.color,
			isPublic: project.isPublic,
			publicSlug: project.publicSlug
		},
		workspaceIdentifier: workspace.identifier,
		projectRole: role,
		members: members.map((m) => ({ ...m.user, role: m.role })),
		milestones,
		labels
	};
};
