import { test, expect, type Page, type BrowserContext } from '@playwright/test';
import pg from 'pg';

const BASE_URL = 'http://localhost:5173';
const DB_URL = 'postgresql://milestone:milestone@localhost:5432/milestone';

interface OwnerSetup {
	wsSlug: string;
	projectSlug: string;
	taskId: string;
	projectId: string;
}

// Set up owner with workspace, project, task, and a pending VIEWER invitation
async function setupOwnerWithInvite(
	page: Page,
	suffix: string,
	viewerEmail: string
): Promise<OwnerSetup> {
	const wsSlug = `vp-ws-${suffix}`;

	await page.goto('/register');
	await page.locator('input[name="name"]').fill('VP Owner');
	await page.locator('input[name="email"]').fill(`vp-owner-${suffix}@example.com`);
	await page.locator('input[name="password"]').fill('testpassword123');
	await page.getByRole('button', { name: 'Create account' }).click();
	await expect(page).toHaveURL('/new-workspace');

	await page.locator('input[name="name"]').fill(wsSlug);
	await page.getByRole('button', { name: 'Create workspace' }).click();
	await page.waitForURL(new RegExp(`/${wsSlug}`));

	// Capture projectId from the /api/tasks POST body when creating the first task
	const taskPostPromise = page.waitForRequest(
		(req) => req.url().includes('/api/tasks') && req.method() === 'POST'
	);

	await page.getByText('New project').click();
	await page.locator('input[name="name"]').fill('VP Project');
	await page.getByRole('button', { name: 'Create project' }).click();
	await page.waitForURL(/\/projects\/vp-project\/board/);

	await page.getByRole('button', { name: 'Add task to Backlog' }).click();
	await page.locator('input[name="title"]').fill('VP Task');
	await page.getByRole('dialog').getByRole('button', { name: 'Create' }).click();
	await expect(page.getByText('VP Task')).toBeVisible();

	const taskPost = await taskPostPromise;
	const projectId: string = taskPost.postDataJSON()?.projectId ?? '';

	// Navigate to task detail to get taskId from URL
	await page.getByRole('link', { name: 'VP Task' }).click();
	await page.waitForURL(/\/tasks\//);
	const taskId = page.url().split('/tasks/')[1].split('?')[0];

	// Invite viewerEmail as VIEWER via project settings
	await page.goto(`/${wsSlug}/projects/vp-project/settings`);
	await page.waitForURL(/\/settings/);
	await page.locator('input[name="email"]').fill(viewerEmail);
	await page.locator('select[name="role"]').selectOption('VIEWER');
	await page.getByRole('button', { name: 'Invite' }).click();
	await expect(page.getByText('Invitation sent!')).toBeVisible();

	return { wsSlug, projectSlug: 'vp-project', taskId, projectId };
}

async function getInviteToken(email: string): Promise<string> {
	const client = new pg.Client({ connectionString: DB_URL });
	await client.connect();
	const result = await client.query<{ token: string }>(
		'SELECT token FROM "Invitation" WHERE email = $1 ORDER BY "createdAt" DESC LIMIT 1',
		[email]
	);
	await client.end();
	return result.rows[0]?.token ?? '';
}

// Register and join the project via the invite link (register action on invite page)
async function acceptInviteAsNewViewer(
	ctx: BrowserContext,
	token: string,
	viewerName: string
): Promise<Page> {
	const viewerPage = await ctx.newPage();
	await viewerPage.goto(`/invite/${token}`);
	await viewerPage.waitForURL(/\/invite\//);

	// Not logged in — use the register form on the invite page
	await viewerPage.locator('input[name="name"]').fill(viewerName);
	await viewerPage.locator('input[name="password"]').fill('testpassword123');
	await viewerPage.getByRole('button', { name: 'Create Account & Join' }).click();
	// Redirects to '/' then on to the workspace the viewer was just added to
	await viewerPage.waitForURL((url) => !url.pathname.startsWith('/invite/'));

	return viewerPage;
}

// ── Shared helpers called per-test ──────────────────────────────────────────

async function makeViewerSession(
	page: Page,
	browser: Parameters<Parameters<typeof test>[1]>[0]['browser'],
	suffix: string
): Promise<{ setup: OwnerSetup; viewerPage: Page; viewerCtx: BrowserContext }> {
	const viewerEmail = `vp-viewer-${suffix}@example.com`;
	const setup = await setupOwnerWithInvite(page, suffix, viewerEmail);
	const token = await getInviteToken(viewerEmail);

	const viewerCtx = await browser.newContext({ baseURL: BASE_URL });
	const viewerPage = await acceptInviteAsNewViewer(viewerCtx, token, 'VP Viewer');

	return { setup, viewerPage, viewerCtx };
}

// ── Tests ───────────────────────────────────────────────────────────────────

test.describe('Viewer permissions', () => {
	test('POST /api/tasks returns 403 for viewer', async ({ page, browser }) => {
		const { setup, viewerPage, viewerCtx } = await makeViewerSession(
			page,
			browser,
			`tc${Date.now()}`
		);

		const res = await viewerPage.request.post('/api/tasks', {
			data: { projectId: setup.projectId, title: 'Hacked task' }
		});
		expect(res.status()).toBe(403);

		await viewerCtx.close();
	});

	test('PATCH /api/tasks/:id returns 403 for viewer', async ({ page, browser }) => {
		const { setup, viewerPage, viewerCtx } = await makeViewerSession(
			page,
			browser,
			`tp${Date.now()}`
		);

		const res = await viewerPage.request.patch(`/api/tasks/${setup.taskId}`, {
			data: { status: 'IN_PROGRESS' }
		});
		expect(res.status()).toBe(403);

		await viewerCtx.close();
	});

	test('POST /api/comments returns 403 for viewer', async ({ page, browser }) => {
		const { setup, viewerPage, viewerCtx } = await makeViewerSession(
			page,
			browser,
			`tco${Date.now()}`
		);

		const res = await viewerPage.request.post('/api/comments', {
			data: { taskId: setup.taskId, content: 'Viewer comment' }
		});
		expect(res.status()).toBe(403);

		await viewerCtx.close();
	});

	test('board hides "Add task" buttons for viewer', async ({ page, browser }) => {
		const { setup, viewerPage, viewerCtx } = await makeViewerSession(
			page,
			browser,
			`tb${Date.now()}`
		);

		await viewerPage.goto(`/${setup.wsSlug}/projects/${setup.projectSlug}/board`);
		await viewerPage.waitForURL(/\/board/);

		// Can see the task
		await expect(viewerPage.getByText('VP Task')).toBeVisible();
		// Cannot see any "Add task to …" column buttons
		await expect(viewerPage.getByRole('button', { name: /Add task to/i })).not.toBeVisible();

		await viewerCtx.close();
	});

	test('task detail hides comment form for viewer', async ({ page, browser }) => {
		const { setup, viewerPage, viewerCtx } = await makeViewerSession(
			page,
			browser,
			`td${Date.now()}`
		);

		await viewerPage.goto(
			`/${setup.wsSlug}/projects/${setup.projectSlug}/tasks/${setup.taskId}`
		);
		await viewerPage.waitForURL(/\/tasks\//);

		// Can read the task title
		await expect(viewerPage.getByText('VP Task')).toBeVisible();
		// Comment textarea must not be present
		await expect(viewerPage.locator('textarea')).not.toBeVisible();

		await viewerCtx.close();
	});
});
