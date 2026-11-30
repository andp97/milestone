import { fail, redirect } from '@sveltejs/kit';
import type { Actions, PageServerLoad } from './$types.js';
import { db } from '#lib/server/db.js';
import { verifyPassword, createSession } from '#lib/server/auth.js';

export const load: PageServerLoad = async ({ locals }) => {
	if (locals.user) throw redirect(302, '/');
};

export const actions: Actions = {
	default: async ({ request, cookies }) => {
		const data = await request.formData();
		const email = data.get('email')?.toString().trim().toLowerCase();
		const password = data.get('password')?.toString();

		if (!email || !password) {
			return fail(400, { error: 'Email and password are required', email });
		}

        try {
            const user = await db.user.findUnique({ where: { email } });
            if (!user || !(await verifyPassword(password, user.passwordHash))) {
                return fail(400, { error: 'Invalid email or password', email });
            }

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
            return fail(500, { error: 'Service temporary unavailable', email });
        }

        throw redirect(302, '/');
	}
};
