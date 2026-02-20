import { fail, redirect } from '@sveltejs/kit';
import { db } from '$lib/server/db.js';
import { hashPassword, deleteUserSessions, createSession } from '$lib/server/auth.js';
import type { Actions, PageServerLoad } from './$types.js';

export const load: PageServerLoad = async ({ params }) => {
	const record = await db.passwordResetToken.findUnique({
		where: { token: params.token },
		include: { user: { select: { email: true } } }
	});

	if (!record || record.expiresAt < new Date()) {
		return { valid: false, email: null };
	}

	return { valid: true, email: record.user.email };
};

export const actions: Actions = {
	default: async ({ params, request, cookies }) => {
		const record = await db.passwordResetToken.findUnique({
			where: { token: params.token },
			include: { user: true }
		});

		if (!record || record.expiresAt < new Date()) {
			return fail(400, { error: 'This reset link has expired or is invalid.' });
		}

		const data = await request.formData();
		const password = data.get('password');
		const confirmPassword = data.get('confirmPassword');

		if (!password || typeof password !== 'string' || password.length < 8) {
			return fail(400, { error: 'Password must be at least 8 characters.' });
		}
		if (password !== confirmPassword) {
			return fail(400, { error: 'Passwords do not match.' });
		}

		const passwordHash = await hashPassword(password);

		await db.user.update({
			where: { id: record.userId },
			data: { passwordHash }
		});

		await db.passwordResetToken.delete({ where: { id: record.id } });
		await deleteUserSessions(record.userId);

		const sessionId = await createSession(record.userId);
		cookies.set('session_id', sessionId, {
			path: '/',
			httpOnly: true,
			secure: process.env.NODE_ENV === 'production',
			sameSite: 'lax',
			maxAge: 30 * 24 * 60 * 60
		});

		redirect(303, '/');
	}
};
