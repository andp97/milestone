import { error, fail, redirect } from '@sveltejs/kit';
import type { Actions, PageServerLoad } from './$types.js';
import { db } from '#lib/server/db.js';
import { hashPassword, createSession } from '#lib/server/auth.js';

export const load: PageServerLoad = async ({ params, locals }) => {
	const invitation = await db.invitation.findUnique({
		where: { token: params.token },
		include: { project: { select: { name: true } } }
	});

	if (!invitation || invitation.expiresAt < new Date()) {
		throw error(404, 'Invalid or expired invitation');
	}

	return {
		invitation: {
			email: invitation.email,
			projectName: invitation.project.name,
			role: invitation.role
		},
		isLoggedIn: !!locals.user,
		loggedInEmail: locals.user?.email || null
	};
};

export const actions: Actions = {
	// Accept as logged-in user
	accept: async ({ params, locals }) => {
		if (!locals.user) throw error(401);

		const invitation = await db.invitation.findUnique({
			where: { token: params.token }
		});
		if (!invitation || invitation.expiresAt < new Date()) {
			return fail(400, { error: 'Invitation expired' });
		}

		if (locals.user.email !== invitation.email) {
			return fail(403, { error: 'This invitation was sent to a different email address.' });
		}

		// Add to project
		await db.projectMember.upsert({
			where: { userId_projectId: { userId: locals.user.id, projectId: invitation.projectId } },
			create: { userId: locals.user.id, projectId: invitation.projectId, role: invitation.role },
			update: { role: invitation.role }
		});

		// Also ensure workspace membership
		const project = await db.project.findUnique({ where: { id: invitation.projectId } });
		if (project) {
			await db.workspaceMember.upsert({
				where: { userId_workspaceId: { userId: locals.user.id, workspaceId: project.workspaceId } },
				create: { userId: locals.user.id, workspaceId: project.workspaceId },
				update: {}
			});
		}

		await db.invitation.delete({ where: { id: invitation.id } });

		throw redirect(302, '/');
	},

	// Register new user and accept
	register: async ({ params, request, cookies }) => {
		const invitation = await db.invitation.findUnique({
			where: { token: params.token }
		});
		if (!invitation || invitation.expiresAt < new Date()) {
			return fail(400, { error: 'Invitation expired' });
		}

		const data = await request.formData();
		const name = data.get('name')?.toString().trim();
		const password = data.get('password')?.toString();

		if (!name || !password || password.length < 8) {
			return fail(400, { error: 'Name and password (8+ chars) required', name: name ?? '' });
		}

		// Check if user exists
		let user = await db.user.findUnique({ where: { email: invitation.email } });
		if (user) {
			return fail(400, { error: 'Account exists. Please login first, then accept the invitation.' });
		}

		user = await db.user.create({
			data: { name, email: invitation.email, passwordHash: await hashPassword(password) }
		});

		// Add to project
		await db.projectMember.create({
			data: { userId: user.id, projectId: invitation.projectId, role: invitation.role }
		});

		// Also ensure workspace membership
		const project = await db.project.findUnique({ where: { id: invitation.projectId } });
		if (project) {
			await db.workspaceMember.create({
				data: { userId: user.id, workspaceId: project.workspaceId }
			});
		}

		await db.invitation.delete({ where: { id: invitation.id } });

		const sessionId = await createSession(user.id);
		cookies.set('session_id', sessionId, {
			path: '/',
			httpOnly: true,
			secure: process.env.NODE_ENV === 'production',
			sameSite: 'lax',
			maxAge: 30 * 24 * 60 * 60
		});

		throw redirect(302, '/');
	}
};
