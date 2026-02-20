import { fail } from '@sveltejs/kit';
import { nanoid } from 'nanoid';
import { db } from '$lib/server/db.js';
import { sendPasswordResetEmail } from '$lib/server/email.js';
import type { Actions } from './$types.js';

export const actions: Actions = {
	default: async ({ request }) => {
		const data = await request.formData();
		const email = data.get('email');

		if (!email || typeof email !== 'string') {
			return fail(400, { error: 'Email is required' });
		}

		const user = await db.user.findUnique({ where: { email } });

		if (user) {
			await db.passwordResetToken.deleteMany({ where: { userId: user.id } });

			const token = nanoid(32);
			await db.passwordResetToken.create({
				data: {
					userId: user.id,
					token,
					expiresAt: new Date(Date.now() + 60 * 60 * 1000)
				}
			});

			await sendPasswordResetEmail(email, token);
		}

		return { sent: true };
	}
};
