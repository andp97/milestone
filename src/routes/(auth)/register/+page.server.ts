import { fail, redirect } from '@sveltejs/kit';
import type { Actions, PageServerLoad } from './$types.js';
import { db } from '#lib/server/db.js';
import { hashPassword, createSession } from '#lib/server/auth.js';
import { verifyTurnstile } from '#lib/server/turnstile.js';

export const load: PageServerLoad = async ({ locals }) => {
	if (locals.user) throw redirect(302, '/');
};

export const actions: Actions = {
	default: async ({ request, cookies, getClientAddress }) => {
		const data = await request.formData();
		const name = data.get('name')?.toString().trim();
		const email = data.get('email')?.toString().trim().toLowerCase();
		const password = data.get('password')?.toString();
		const turnstileToken = data.get('cf-turnstile-response')?.toString();

		if (!name || !email || !password) {
			return fail(400, { error: 'All fields are required', name, email });
		}

		if (!(await verifyTurnstile(turnstileToken, getClientAddress()))) {
			return fail(400, { error: 'Verification failed. Please try again.', name, email });
		}

		if (password.length < 8) {
			return fail(400, { error: 'Password must be at least 8 characters', name, email });
		}

        try{
            const existing = await db.user.findUnique({ where: { email } });
            if (existing) {
                return fail(400, { error: 'An account with this email already exists', name, email });
            }

            const user = await db.user.create({
                data: {
                    name,
                    email,
                    passwordHash: await hashPassword(password)
                }
            });

            const sessionId = await createSession(user.id);
            cookies.set('session_id', sessionId, {
                path: '/',
                httpOnly: true,
                secure: process.env.NODE_ENV === 'production',
                sameSite: 'lax',
                maxAge: 30 * 24 * 60 * 60
            });
        }catch(e){
            console.error(e);
            return fail(500, { error: 'Service temporary unavailable', name, email });
        }

		throw redirect(302, '/');
	}
};
