import { test, expect, type Page } from '@playwright/test';

async function setupProjectBoard(page: Page, suffix: string): Promise<void> {
	const email = `task-${suffix}-${Date.now()}@example.com`;
	await page.goto('/register');
	await page.getByLabel('Name').fill('Task Tester');
	await page.getByLabel('Email').fill(email);
	await page.getByLabel('Password').fill('testpassword123');
	await page.getByRole('button', { name: 'Create account' }).click();
	await expect(page).toHaveURL('/new-workspace');

	await page.getByLabel('Workspace name').fill(`ws-${suffix}`);
	await page.getByRole('button', { name: 'Create workspace' }).click();
	await page.waitForURL(new RegExp(`/ws-${suffix}`));

	await page.getByText('New project').click();
	await page.getByLabel('Project name').fill('Task Project');
	await page.getByRole('button', { name: 'Create project' }).click();
	await page.waitForURL(/\/projects\/task-project\/board/);
}

test.describe('Tasks', () => {
	test('create a task via board dialog', async ({ page }) => {
		await setupProjectBoard(page, 'create');

		// Click the aria-labelled + button on the Backlog column
		await page.getByRole('button', { name: 'Add task to Backlog' }).click();

		// Dialog should open
		await expect(page.getByRole('heading', { name: 'New Task' })).toBeVisible();
		await page.getByLabel('Title').fill('My first task');
		await page.getByRole('dialog').getByRole('button', { name: 'Create' }).click();

		// Task should appear on board
		await expect(page.getByText('My first task')).toBeVisible();
	});

	test('create a task and view it in list view', async ({ page }) => {
		await setupProjectBoard(page, 'list');

		// Create task via board
		await page.getByRole('button', { name: 'Add task to Backlog' }).click();
		await page.getByLabel('Title').fill('List view task');
		await page.getByRole('dialog').getByRole('button', { name: 'Create' }).click();
		await expect(page.getByText('List view task')).toBeVisible();

		// Switch to list view
		await page.getByRole('link', { name: 'List', exact: true }).click();
		await page.waitForURL(/\/list/);

		// Task should be visible in list
		await expect(page.getByText('List view task')).toBeVisible();
	});

	test('click task to see detail page', async ({ page }) => {
		await setupProjectBoard(page, 'detail');

		// Create a task
		await page.getByRole('button', { name: 'Add task to Backlog' }).click();
		await page.getByLabel('Title').fill('Detail task');
		await page.getByRole('dialog').getByRole('button', { name: 'Create' }).click();
		await expect(page.getByText('Detail task')).toBeVisible();

		// Click on the task card link
		await page.getByRole('link', { name: 'Detail task' }).click();
		await page.waitForURL(/\/tasks\//);

		// Should see task detail
		await expect(page.getByRole('heading', { name: 'Detail task' })).toBeVisible();
		await expect(page.getByText('Status', { exact: true })).toBeVisible();
		await expect(page.getByText('Priority', { exact: true })).toBeVisible();
		await expect(page.getByText('Comments', { exact: true })).toBeVisible();
	});
});
