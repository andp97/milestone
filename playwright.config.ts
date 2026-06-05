import { defineConfig } from '@playwright/test';

const isCI = !!process.env.CI;

export default defineConfig({
	testDir: './e2e',
	timeout: 30000,
	expect: { timeout: 10000 },
	fullyParallel: false,
	retries: isCI ? 1 : 0,
	workers: 1,
	reporter: 'list',
	use: {
		baseURL: 'http://localhost:5173',
		trace: 'on-first-retry',
		screenshot: 'only-on-failure'
	},
	projects: [
		{
			name: 'chromium',
			use: { browserName: 'chromium' }
		}
	],
	webServer: {
		command: isCI ? 'node build' : 'pnpm dev',
		url: 'http://localhost:5173',
		reuseExistingServer: !isCI,
		timeout: 60000,
		// Turnstile is opt-in; pin it OFF for the suite so the auth/register tests
		// stay deterministic and never depend on a local .env that enables it.
		// (Has no effect when an already-running dev server is reused.)
		env: {
			...process.env,
			PUBLIC_TURNSTILE_SITE_KEY: '',
			TURNSTILE_SECRET_KEY: ''
		}
	}
});
