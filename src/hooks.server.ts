import type { Handle, HandleServerError } from '@sveltejs/kit/hooks';
import { validateSession } from '#lib/server/auth.js';

export const handle: Handle = async ({ event, resolve }) => {
	const sessionId = event.cookies.get('session_id');

    try {
        if (sessionId) {
            const session = await validateSession(sessionId);
            if (session) {
                event.locals.user = session.user;
                event.locals.sessionId = sessionId;
            } else {
                event.locals.user = null;
                event.locals.sessionId = null;
                event.cookies.delete('session_id', { path: '/' });
            }
        } else {
            event.locals.user = null;
            event.locals.sessionId = null;
        }
    } catch (e) {
        console.error(e);
        event.locals.user = null;
        event.locals.sessionId = null;
    }


	return resolve(event);
};

export const handleError: HandleServerError = ({ error, event, kind }) => {
	// SvelteKit 3 also calls this hook for expected HTTP errors. Log only unexpected ones.
	if (kind !== 'unknown') return;
	console.error(`[server error] ${event.request.method} ${event.url.pathname}`, error);
};
