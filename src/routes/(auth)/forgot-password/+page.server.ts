import { fail } from '@sveltejs/kit';
import { nanoid } from 'nanoid';
import { db } from '$lib/server/db.js';
import { sendPasswordResetEmail } from '$lib/server/email.js';
import { verifyTurnstile } from '$lib/server/turnstile.js';
import type { Actions } from './$types.js';

export const actions: Actions = {
	default: async ({ request, getClientAddress }) => {
		const data = await request.formData();
		const email = data.get('email');
		const turnstileToken = data.get('cf-turnstile-response')?.toString();

		if (!email || typeof email !== 'string') {
			return fail(400, { error: 'Email is required' });
		}

		if (!(await verifyTurnstile(turnstileToken, getClientAddress()))) {
			return fail(400, { error: 'Verification failed. Please try again.' });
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
