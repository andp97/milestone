import { TURNSTILE_SECRET_KEY } from '$app/env/private';

const SITEVERIFY_URL = 'https://challenges.cloudflare.com/turnstile/v0/siteverify';

/** Turnstile enforcement is active only when a secret key is configured (opt-in). */
export function turnstileEnabled(): boolean {
	return !!TURNSTILE_SECRET_KEY;
}

/**
 * Verify a Turnstile token with Cloudflare's siteverify API.
 *
 * Returns `true` when Turnstile is not configured, so self-hosted instances
 * without keys (and local dev / CI) keep working. When configured, a missing
 * token fails immediately without a network call; otherwise the token is
 * validated against Cloudflare.
 */
export async function verifyTurnstile(
	token: string | undefined | null,
	remoteip?: string
): Promise<boolean> {
	const secret = TURNSTILE_SECRET_KEY;
	if (!secret) return true; // not configured → skip verification
	if (!token) return false; // configured but no token → reject (no network needed)

	const body = new URLSearchParams({ secret, response: token });
	if (remoteip) body.set('remoteip', remoteip);

	try {
		const res = await fetch(SITEVERIFY_URL, {
			method: 'POST',
			headers: { 'content-type': 'application/x-www-form-urlencoded' },
			body
		});
		const data = (await res.json()) as { success: boolean };
		return data.success === true;
	} catch (e) {
		console.error('Turnstile verification request failed', e);
		return false;
	}
}
