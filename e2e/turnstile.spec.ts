import { test, expect } from '@playwright/test';

/**
 * Turnstile is opt-in (active only when PUBLIC_TURNSTILE_SITE_KEY +
 * TURNSTILE_SECRET_KEY are configured). The e2e webServer pins it OFF (see
 * playwright.config.ts) so the whole suite stays deterministic and offline.
 *
 * These tests assert the default self-hosted behaviour: no widget renders and
 * the registration / password-reset forms keep working (server-side
 * verifyTurnstile() skips when unconfigured). The enabled gate (configured →
 * a valid token is required, missing token → 400) is enforced by
 * src/lib/server/turnstile.ts; exercising it suite-wide would force every
 * registration test to solve a live Cloudflare widget.
 */

test('register page renders no Turnstile widget when unconfigured', async ({ page }) => {
	await page.goto('/register');
	await expect(page.locator('.cf-turnstile')).toHaveCount(0);
});

test('forgot-password page renders no Turnstile widget when unconfigured', async ({ page }) => {
	await page.goto('/forgot-password');
	await expect(page.locator('.cf-turnstile')).toHaveCount(0);
});

test('registration succeeds without a captcha when Turnstile is unconfigured', async ({ page }) => {
	const email = `turnstile-${Date.now()}@example.com`;

	await page.goto('/register');
	await page.locator('input[name="name"]').fill('Turnstile Tester');
	await page.locator('input[name="email"]').fill(email);
	await page.locator('input[name="password"]').fill('password123');
	await page.getByRole('button', { name: 'Create account' }).click();

	// A successful registration creates a session and redirects away from /register.
	await page.waitForURL((url) => !url.pathname.startsWith('/register'));
	expect(page.url()).not.toContain('/register');
});

test('forgot-password succeeds without a captcha when Turnstile is unconfigured', async ({ page }) => {
	await page.goto('/forgot-password');
	await page.locator('input[name="email"]').fill(`nobody-${Date.now()}@example.com`);
	await page.getByRole('button', { name: 'Send reset link' }).click();

	await expect(page.getByText('Check your inbox')).toBeVisible();
});
