import { test, expect, type Page } from '@playwright/test';
import pg from 'pg';

const BASE_URL = 'http://localhost:5173';
const DB_URL = 'postgresql://milestone:milestone@localhost:5432/milestone';

// Register a user and complete the new-workspace step
async function registerAndSetup(
	page: Page,
	name: string,
	emailPrefix: string,
	workspaceLabel: string
): Promise<string> {
	const email = `${emailPrefix}-${Date.now()}@example.com`;
	await page.goto('/register');
	await page.locator('input[name="name"]').fill(name);
	await page.locator('input[name="email"]').fill(email);
	await page.locator('input[name="password"]').fill('testpassword123');
	await page.getByRole('button', { name: 'Create account' }).click();
	await expect(page).toHaveURL('/new-workspace');

	await page.locator('input[name="name"]').fill(workspaceLabel);
	await page.getByRole('button', { name: 'Create workspace' }).click();
	await page.waitForURL(new RegExp(`/${workspaceLabel.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}`));

	return email;
}

interface OwnerResources {
	taskId: string;
	projectId: string;
}

// Set up owner with workspace + project + task, return IDs
async function setupOwner(page: Page, suffix: string): Promise<OwnerResources> {
	const wsLabel = `sec-ws-${suffix}`;
	await registerAndSetup(page, 'Owner', `sec-owner-${suffix}`, wsLabel);

	await page.getByText('New project').click();
	await page.locator('input[name="name"]').fill('SecProject');
	await page.getByRole('button', { name: 'Create project' }).click();
	await page.waitForURL(/\/projects\/secproject\/board/);

	// Capture projectId from the /api/tasks POST body when creating the task
	const taskPostPromise = page.waitForRequest(
		(req) => req.url().includes('/api/tasks') && req.method() === 'POST'
	);

	await page.getByRole('button', { name: 'Add task to Backlog' }).click();
	await page.locator('input[name="title"]').fill('SecTask');
	await page.getByRole('dialog').getByRole('button', { name: 'Create' }).click();
	await expect(page.getByText('SecTask')).toBeVisible();

	const taskPost = await taskPostPromise;
	const projectId: string = taskPost.postDataJSON()?.projectId ?? '';

	// Navigate to task detail to get taskId from URL
	await page.getByRole('link', { name: 'SecTask' }).click();
	await page.waitForURL(/\/tasks\//);
	const taskUrl = page.url();
	const taskId = taskUrl.split('/tasks/')[1].split('?')[0];

	return { taskId, projectId };
}

// Log in as outsider in a separate browser context
async function loginAsOutsider(page: Page, suffix: string): Promise<void> {
	const wsLabel = `sec-out-${suffix}`;
	await registerAndSetup(page, 'Outsider', `sec-out-${suffix}`, wsLabel);
}

test.describe('Security: IDOR Protection', () => {
	test("Task PATCH — outsider cannot update another user's task", async ({ page, browser }) => {
		const suffix = Date.now().toString();

		const { taskId } = await setupOwner(page, suffix);

		const outsiderCtx = await browser.newContext({ baseURL: BASE_URL });
		const outsiderPage = await outsiderCtx.newPage();
		await loginAsOutsider(outsiderPage, `p${suffix}`);

		const response = await outsiderPage.request.patch(`/api/tasks/${taskId}`, {
			data: { title: 'Hacked title' }
		});
		expect(response.status()).toBe(403);

		await outsiderCtx.close();
	});

	test("Task DELETE — outsider cannot delete another user's task", async ({ page, browser }) => {
		const suffix = `d${Date.now()}`;

		const { taskId } = await setupOwner(page, suffix);

		const outsiderCtx = await browser.newContext({ baseURL: BASE_URL });
		const outsiderPage = await outsiderCtx.newPage();
		await loginAsOutsider(outsiderPage, suffix);

		const response = await outsiderPage.request.delete(`/api/tasks/${taskId}`);
		expect(response.status()).toBe(403);

		await outsiderCtx.close();
	});

	test("Comment POST — outsider cannot comment on another user's task", async ({
		page,
		browser
	}) => {
		const suffix = `c${Date.now()}`;

		const { taskId } = await setupOwner(page, suffix);

		const outsiderCtx = await browser.newContext({ baseURL: BASE_URL });
		const outsiderPage = await outsiderCtx.newPage();
		await loginAsOutsider(outsiderPage, suffix);

		const response = await outsiderPage.request.post('/api/comments', {
			data: { taskId, content: 'Unauthorized comment' }
		});
		expect(response.status()).toBe(403);

		await outsiderCtx.close();
	});

	test("Time start POST — outsider cannot start timer on another user's task", async ({
		page,
		browser
	}) => {
		const suffix = `ts${Date.now()}`;

		const { taskId } = await setupOwner(page, suffix);

		const outsiderCtx = await browser.newContext({ baseURL: BASE_URL });
		const outsiderPage = await outsiderCtx.newPage();
		await loginAsOutsider(outsiderPage, suffix);

		const response = await outsiderPage.request.post('/api/time/start', {
			data: { taskId }
		});
		expect(response.status()).toBe(403);

		await outsiderCtx.close();
	});

	test("Time manual POST — outsider cannot log manual time on another user's task", async ({
		page,
		browser
	}) => {
		const suffix = `tm${Date.now()}`;

		const { taskId } = await setupOwner(page, suffix);

		const outsiderCtx = await browser.newContext({ baseURL: BASE_URL });
		const outsiderPage = await outsiderCtx.newPage();
		await loginAsOutsider(outsiderPage, suffix);

		const response = await outsiderPage.request.post('/api/time', {
			data: { taskId, duration: 3600 }
		});
		expect(response.status()).toBe(403);

		await outsiderCtx.close();
	});

	test("SSE GET — outsider cannot subscribe to another user's project stream", async ({
		page,
		browser
	}) => {
		const suffix = `s${Date.now()}`;

		const { projectId } = await setupOwner(page, suffix);

		const outsiderCtx = await browser.newContext({ baseURL: BASE_URL });
		const outsiderPage = await outsiderCtx.newPage();
		await loginAsOutsider(outsiderPage, suffix);

		const response = await outsiderPage.request.get(`/api/sse/${projectId}`);
		expect(response.status()).toBe(403);

		await outsiderCtx.close();
	});

	test('Invite accept — logged-in user cannot accept invitation for different email', async ({
		page,
		browser
	}) => {
		const suffix = `i${Date.now()}`;

		await setupOwner(page, suffix);

		// Navigate to project settings to create an invitation
		await page.getByRole('link', { name: 'Settings', exact: true }).click();
		await page.waitForURL(/\/settings/);

		const victimEmail = `sec-victim-${suffix}@example.com`;
		await page.locator('input[name="email"]').fill(victimEmail);
		await page.getByRole('button', { name: 'Invite' }).click();
		await expect(page.getByText('Invitation sent!')).toBeVisible();

		// Fetch the invitation token directly from the DB
		const client = new pg.Client({ connectionString: DB_URL });
		await client.connect();
		const result = await client.query<{ token: string }>(
			'SELECT token FROM "Invitation" WHERE email = $1 ORDER BY "createdAt" DESC LIMIT 1',
			[victimEmail]
		);
		await client.end();

		const token = result.rows[0]?.token;
		expect(token).toBeTruthy();

		// Set up outsider (different email than victimEmail)
		const outsiderCtx = await browser.newContext({ baseURL: BASE_URL });
		const outsiderPage = await outsiderCtx.newPage();
		await loginAsOutsider(outsiderPage, suffix);

		// Outsider navigates to the invite link meant for victimEmail
		await outsiderPage.goto(`/invite/${token}`);
		await outsiderPage.waitForURL(/\/invite\//);

		// The "Accept" button should be visible (outsider IS logged in)
		const acceptButton = outsiderPage.getByRole('button', { name: 'Accept Invitation' });
		await expect(acceptButton).toBeVisible();
		await acceptButton.click();

		// Should show error about wrong email, NOT redirect away
		await expect(outsiderPage.getByText('different email address')).toBeVisible();

		await outsiderCtx.close();
	});
});
