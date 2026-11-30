import { redirect } from '@sveltejs/kit';
import type { Actions } from './$types.js';
import { deleteSession } from '#lib/server/auth.js';

export const actions: Actions = {
	default: async ({ locals, cookies }) => {
		if (locals.sessionId) {
			await deleteSession(locals.sessionId);
		}
		cookies.delete('session_id', { path: '/' });
		throw redirect(302, '/login');
	}
};
