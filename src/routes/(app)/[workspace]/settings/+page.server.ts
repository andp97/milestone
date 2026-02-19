import { fail } from '@sveltejs/kit';
import type { Actions, PageServerLoad } from './$types.js';
import { db } from '$lib/server/db.js';
import { requireAuth, getWorkspaceMember, canAdminWorkspace } from '$lib/server/permissions.js';

export const load: PageServerLoad = async ({ params, locals }) => {
	const user = await requireAuth(locals);
	const { workspace, member } = await getWorkspaceMember(user.id, params.workspace);

	const members = await db.workspaceMember.findMany({
		where: { workspaceId: workspace.id },
		include: { user: { select: { id: true, name: true, email: true, avatar: true } } },
		orderBy: { createdAt: 'asc' }
	});

	return {
		workspaceDetail: workspace,
		isAdmin: canAdminWorkspace(member.role),
		workspaceMembers: members.map((m) => ({ ...m.user, role: m.role, memberId: m.id }))
	};
};

export const actions: Actions = {
	updateName: async ({ request, params, locals }) => {
		const user = await requireAuth(locals);
		const { workspace, member } = await getWorkspaceMember(user.id, params.workspace);
		if (!canAdminWorkspace(member.role)) return fail(403, { error: 'Insufficient permissions' });

		const data = await request.formData();
		const name = data.get('name')?.toString().trim();
		if (!name) return fail(400, { error: 'Name is required' });

		await db.workspace.update({ where: { id: workspace.id }, data: { name } });
		return { success: true };
	},

	removeMember: async ({ request, params, locals }) => {
		const user = await requireAuth(locals);
		const { workspace, member } = await getWorkspaceMember(user.id, params.workspace);
		if (!canAdminWorkspace(member.role)) return fail(403, { error: 'Insufficient permissions' });

		const data = await request.formData();
		const memberId = data.get('memberId')?.toString();
		if (!memberId) return fail(400, { error: 'Member ID required' });

		await db.workspaceMember.delete({ where: { id: memberId } });
		return { success: true };
	}
};
