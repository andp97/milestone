import { fail } from '@sveltejs/kit';
import type { Actions, PageServerLoad } from './$types.js';
import { db } from '$lib/server/db.js';
import { nanoid } from 'nanoid';
import { requireAuth, getProjectMember } from '$lib/server/permissions.js';
import { sendInvitationEmail } from '$lib/server/email.js';
import { ProjectRole } from '@prisma/client';

export const load: PageServerLoad = async ({ parent }) => {
	const { project } = await parent();

	const invitations = await db.invitation.findMany({
		where: { projectId: project.id },
		orderBy: { createdAt: 'desc' }
	});

	return { invitations };
};

export const actions: Actions = {
	togglePublic: async ({ params, locals }) => {
		const user = await requireAuth(locals);
		const { project, role } = await getProjectMember(user.id, params.workspace, params.project);
		if (role !== ProjectRole.ADMIN) return fail(403);

		const publicSlug = project.isPublic ? null : nanoid(12);
		await db.project.update({
			where: { id: project.id },
			data: {
				isPublic: !project.isPublic,
				publicSlug
			}
		});
		return { success: true };
	},

	regenerateSlug: async ({ params, locals }) => {
		const user = await requireAuth(locals);
		const { project, role } = await getProjectMember(user.id, params.workspace, params.project);
		if (role !== ProjectRole.ADMIN) return fail(403);

		await db.project.update({
			where: { id: project.id },
			data: { publicSlug: nanoid(12) }
		});
		return { success: true };
	},

	invite: async ({ request, params, locals }) => {
		const user = await requireAuth(locals);
		const { project, role } = await getProjectMember(user.id, params.workspace, params.project);
		if (role !== ProjectRole.ADMIN) return fail(403, { inviteError: 'Insufficient permissions' });

		const formData = await request.formData();
		const email = formData.get('email')?.toString().trim().toLowerCase();
		const inviteRole = (formData.get('role')?.toString() || ProjectRole.EDITOR) as ProjectRole;

		if (!email) return fail(400, { inviteError: 'Email is required' });

		const token = nanoid(32);
		await db.invitation.create({
			data: {
				projectId: project.id,
				email,
				role: inviteRole,
				token,
				expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)
			}
		});

		try {
			await sendInvitationEmail(email, user.name, project.name, token);
		} catch {
			// Email sending may fail in dev without SMTP
		}

		return { inviteSuccess: true };
	},

	removeInvitation: async ({ request, params, locals }) => {
		const user = await requireAuth(locals);
		const { role } = await getProjectMember(user.id, params.workspace, params.project);
		if (role !== ProjectRole.ADMIN) return fail(403);

		const formData = await request.formData();
		const id = formData.get('id')?.toString();
		if (id) await db.invitation.delete({ where: { id } }).catch(() => {});
		return { success: true };
	}
};
