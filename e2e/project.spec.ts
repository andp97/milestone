import { test, expect, type Page } from '@playwright/test';

async function setupWorkspace(page: Page, suffix: string): Promise<string> {
	const email = `proj-${suffix}-${Date.now()}@example.com`;
	await page.goto('/register');
	await page.getByLabel('Name').fill('Project Tester');
	await page.getByLabel('Email').fill(email);
	await page.getByLabel('Password').fill('testpassword123');
	await page.getByRole('button', { name: 'Create account' }).click();
	await expect(page).toHaveURL('/new-workspace');

	const wsName = `ws-${suffix}`;
	await page.getByLabel('Workspace name').fill(wsName);
	await page.getByRole('button', { name: 'Create workspace' }).click();
	await page.waitForURL(new RegExp(`/${wsName}`));
	return wsName;
}

test.describe('Projects', () => {
	test('create a project and see it in sidebar', async ({ page }) => {
		const wsSlug = await setupWorkspace(page, 'newproj');

		// Navigate to create project
		await page.getByText('New project').click();
		await expect(page.getByRole('heading', { name: 'Create a project' })).toBeVisible();

		await page.getByLabel('Project name').fill('Web App');
		await page.getByRole('button', { name: 'Create project' }).click();

		// Should redirect to project board
		await page.waitForURL(/\/projects\/web-app\/board/);

		// Project should appear in sidebar
		await expect(page.getByRole('link', { name: 'Web App' })).toBeVisible();
	});

	test('project board shows kanban columns', async ({ page }) => {
		const wsSlug = await setupWorkspace(page, 'board');

		await page.getByText('New project').click();
		await page.getByLabel('Project name').fill('Kanban Test');
		await page.getByRole('button', { name: 'Create project' }).click();
		await page.waitForURL(/\/projects\/kanban-test\/board/);

		// Should see all status columns
		await expect(page.getByText('Backlog')).toBeVisible();
		await expect(page.getByText('Todo')).toBeVisible();
		await expect(page.getByText('In Progress')).toBeVisible();
		await expect(page.getByText('In Review')).toBeVisible();
		await expect(page.getByText('Done')).toBeVisible();
	});

	test('can navigate between board, list, milestones, settings', async ({ page }) => {
		const wsSlug = await setupWorkspace(page, 'nav');

		await page.getByText('New project').click();
		await page.getByLabel('Project name').fill('Nav Test');
		await page.getByRole('button', { name: 'Create project' }).click();
		await page.waitForURL(/\/projects\/nav-test\/board/);

		// Navigate to list
		await page.getByRole('link', { name: 'List' }).click();
		await page.waitForURL(/\/list/);
		await expect(page.getByText('No tasks found')).toBeVisible();

		// Navigate to milestones
		await page.getByRole('link', { name: 'Milestones' }).click();
		await page.waitForURL(/\/milestones/);
		await expect(page.getByText('No milestones yet')).toBeVisible();

		// Navigate to settings
		await page.getByRole('link', { name: 'Settings' }).click();
		await page.waitForURL(/\/settings/);
		await expect(page.getByRole('heading', { name: 'Project Settings' })).toBeVisible();
	});
});
