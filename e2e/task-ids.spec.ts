import { test, expect, type Page } from '@playwright/test';

/**
 * Returns the text of the first visible task ID element (e.g. "IDPRO-1").
 * Task IDs are rendered in font-mono spans/paragraphs/tds and match /[A-Z0-9]{3,6}-\d+/.
 */
async function getFirstTaskId(page: Page): Promise<string> {
	const el = page.getByText(/^[A-Z0-9]{3,6}-\d+$/).first();
	await expect(el).toBeVisible();
	return (await el.textContent())!.trim();
}

async function setupProjectBoard(page: Page, suffix: string): Promise<void> {
	const email = `taskid-${suffix}-${Date.now()}@example.com`;
	await page.goto('/register');
	await page.getByLabel('Name').fill('TaskId Tester');
	await page.getByLabel('Email').fill(email);
	await page.getByLabel('Password').fill('testpassword123');
	await page.getByRole('button', { name: 'Create account' }).click();
	await expect(page).toHaveURL('/new-workspace');

	await page.getByLabel('Workspace name').fill(`ws-${suffix}`);
	await page.getByRole('button', { name: 'Create workspace' }).click();
	await page.waitForURL(new RegExp(`/ws-${suffix}`));

	await page.getByText('New project').click();
	await page.getByLabel('Project name').fill('ID Project');
	await page.getByRole('button', { name: 'Create project' }).click();
	await page.waitForURL(/\/projects\/id-project\/board/);
}

test.describe('Task IDs', () => {
	test('task ID shown on board card after creation', async ({ page }) => {
		await setupProjectBoard(page, 'board');

		await page.getByRole('button', { name: 'Add task to Backlog' }).click();
		await page.getByLabel('Title').fill('Board ID task');
		await page.getByRole('dialog').getByRole('button', { name: 'Create' }).click();
		await expect(page.getByText('Board ID task')).toBeVisible();

		// Board card should show a task ID in the format XXXXX-1
		await expect(page.getByText(/^[A-Z0-9]{3,6}-1$/)).toBeVisible();
	});

	test('task ID shown as column in list view', async ({ page }) => {
		await setupProjectBoard(page, 'listview');

		// Create a task on the board
		await page.getByRole('button', { name: 'Add task to Backlog' }).click();
		await page.getByLabel('Title').fill('List view task');
		await page.getByRole('dialog').getByRole('button', { name: 'Create' }).click();
		await expect(page.getByText('List view task')).toBeVisible();

		// Switch to list view
		await page.getByRole('link', { name: 'List', exact: true }).click();
		await page.waitForURL(/\/list/);

		// Task ID column should be visible alongside the task title
		await expect(page.getByText('List view task')).toBeVisible();
		await expect(page.getByText(/^[A-Z0-9]{3,6}-1$/)).toBeVisible();
	});

	test('task ID shown on task detail page', async ({ page }) => {
		await setupProjectBoard(page, 'detail');

		await page.getByRole('button', { name: 'Add task to Backlog' }).click();
		await page.getByLabel('Title').fill('Detail ID task');
		await page.getByRole('dialog').getByRole('button', { name: 'Create' }).click();
		await expect(page.getByText('Detail ID task')).toBeVisible();

		// Navigate to task detail
		await page.getByRole('link', { name: 'Detail ID task' }).click();
		await page.waitForURL(/\/tasks\//);

		// Task ID should appear in the header next to the title
		await expect(page.getByText(/^[A-Z0-9]{3,6}-1$/)).toBeVisible();
		await expect(page.getByRole('heading', { name: 'Detail ID task' })).toBeVisible();
	});

	test('task numbers increment sequentially within a project', async ({ page }) => {
		await setupProjectBoard(page, 'seq');

		for (const title of ['First task', 'Second task', 'Third task']) {
			await page.getByRole('button', { name: 'Add task to Backlog' }).click();
			await page.getByLabel('Title').fill(title);
			await page.getByRole('dialog').getByRole('button', { name: 'Create' }).click();
			await expect(page.getByText(title)).toBeVisible();
		}

		// All three sequential IDs should be visible on the board
		await expect(page.getByText(/^[A-Z0-9]{3,6}-1$/)).toBeVisible();
		await expect(page.getByText(/^[A-Z0-9]{3,6}-2$/)).toBeVisible();
		await expect(page.getByText(/^[A-Z0-9]{3,6}-3$/)).toBeVisible();
	});

	test('tasks in different projects within one workspace have independent counters', async ({ page }) => {
		const email = `taskid-indep-${Date.now()}@example.com`;
		await page.goto('/register');
		await page.getByLabel('Name').fill('Independent Counter Tester');
		await page.getByLabel('Email').fill(email);
		await page.getByLabel('Password').fill('testpassword123');
		await page.getByRole('button', { name: 'Create account' }).click();
		await expect(page).toHaveURL('/new-workspace');

		const wsName = `ws-ind-${Date.now().toString(36).slice(-4)}`;
		await page.getByLabel('Workspace name').fill(wsName);
		await page.getByRole('button', { name: 'Create workspace' }).click();
		await page.waitForURL(new RegExp(`/${wsName}`));

		// Create Project Alpha and its first task
		await page.getByText('New project').click();
		await page.getByLabel('Project name').fill('Alpha Project');
		await page.getByRole('button', { name: 'Create project' }).click();
		await page.waitForURL(/\/projects\/alpha-project\/board/);

		await page.getByRole('button', { name: 'Add task to Backlog' }).click();
		await page.getByLabel('Title').fill('Alpha task');
		await page.getByRole('dialog').getByRole('button', { name: 'Create' }).click();
		await expect(page.getByText('Alpha task')).toBeVisible();

		// Capture the identifier prefix for Alpha (e.g. "ALPHAP" from "ALPHAP-1")
		const alphaId = await getFirstTaskId(page);
		expect(alphaId).toMatch(/^[A-Z0-9]{3,6}-1$/);
		const alphaPrefix = alphaId.split('-')[0];

		// Navigate back to workspace and create Project Beta
		await page.goto(`/${wsName}`);
		await page.getByText('New project').click();
		await page.getByLabel('Project name').fill('Beta Project');
		await page.getByRole('button', { name: 'Create project' }).click();
		await page.waitForURL(/\/projects\/beta-project\/board/);

		// Create a task in Project Beta
		await page.getByRole('button', { name: 'Add task to Backlog' }).click();
		await page.getByLabel('Title').fill('Beta task');
		await page.getByRole('dialog').getByRole('button', { name: 'Create' }).click();
		await expect(page.getByText('Beta task')).toBeVisible();

		// Capture the identifier prefix for Beta
		const betaId = await getFirstTaskId(page);
		expect(betaId).toMatch(/^[A-Z0-9]{3,6}-1$/);
		const betaPrefix = betaId.split('-')[0];

		// Each project starts its own counter at 1 and has a different identifier
		expect(alphaPrefix).not.toBe(betaPrefix);
	});

	test('tasks in two different workspaces have independent counters', async ({ page }) => {
		// ── Workspace 1 ──────────────────────────────────────────────────
		const email1 = `taskid-indep1-${Date.now()}@example.com`;
		await page.goto('/register');
		await page.getByLabel('Name').fill('WS1 User');
		await page.getByLabel('Email').fill(email1);
		await page.getByLabel('Password').fill('testpassword123');
		await page.getByRole('button', { name: 'Create account' }).click();
		await page.waitForURL('/new-workspace');

		const wsName1 = `ws-ind1-${Date.now().toString(36).slice(-4)}`;
		await page.getByLabel('Workspace name').fill(wsName1);
		await page.getByRole('button', { name: 'Create workspace' }).click();
		await page.waitForURL(new RegExp(`/${wsName1}`));

		await page.getByText('New project').click();
		await page.getByLabel('Project name').fill('Ind Project');
		await page.getByRole('button', { name: 'Create project' }).click();
		await page.waitForURL(/\/projects\/ind-project\/board/);

		await page.getByRole('button', { name: 'Add task to Backlog' }).click();
		await page.getByLabel('Title').fill('WS1 task');
		await page.getByRole('dialog').getByRole('button', { name: 'Create' }).click();
		await expect(page.getByText('WS1 task')).toBeVisible();

		const ws1Id = await getFirstTaskId(page);
		expect(ws1Id).toMatch(/^[A-Z0-9]{3,6}-1$/);
		const ws1Prefix = ws1Id.split('-')[0];

		// ── Workspace 2 (separate user / session) ────────────────────────
		await page.context().clearCookies();

		const email2 = `taskid-indep2-${Date.now()}@example.com`;
		await page.goto('/register');
		await page.getByLabel('Name').fill('WS2 User');
		await page.getByLabel('Email').fill(email2);
		await page.getByLabel('Password').fill('testpassword123');
		await page.getByRole('button', { name: 'Create account' }).click();
		await page.waitForURL('/new-workspace');

		const wsName2 = `ws-ind2-${Date.now().toString(36).slice(-4)}`;
		await page.getByLabel('Workspace name').fill(wsName2);
		await page.getByRole('button', { name: 'Create workspace' }).click();
		await page.waitForURL(new RegExp(`/${wsName2}`));

		await page.getByText('New project').click();
		await page.getByLabel('Project name').fill('Ind Project');
		await page.getByRole('button', { name: 'Create project' }).click();
		await page.waitForURL(/\/projects\/ind-project\/board/);

		await page.getByRole('button', { name: 'Add task to Backlog' }).click();
		await page.getByLabel('Title').fill('WS2 task');
		await page.getByRole('dialog').getByRole('button', { name: 'Create' }).click();
		await expect(page.getByText('WS2 task')).toBeVisible();

		const ws2Id = await getFirstTaskId(page);
		expect(ws2Id).toMatch(/^[A-Z0-9]{3,6}-1$/);
		const ws2Prefix = ws2Id.split('-')[0];

		// Both workspaces independently start from 1; their identifiers are different
		expect(ws1Prefix).not.toBe(ws2Prefix);
	});
});
