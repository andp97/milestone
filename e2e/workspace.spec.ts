import { test, expect, type Page } from '@playwright/test';

async function registerAndLogin(page: Page, suffix: string) {
	const email = `ws-${suffix}-${Date.now()}@example.com`;
	await page.goto('/register');
	await page.getByLabel('Name').fill('Workspace Tester');
	await page.getByLabel('Email').fill(email);
	await page.getByLabel('Password').fill('testpassword123');
	await page.getByRole('button', { name: 'Create account' }).click();
	await expect(page).toHaveURL('/new-workspace');
}

test.describe('Workspaces', () => {
	test('create a workspace', async ({ page }) => {
		await registerAndLogin(page, 'create');

		await page.getByLabel('Workspace name').fill('My Team');
		await page.getByRole('button', { name: 'Create workspace' }).click();

		// Should redirect to workspace page
		await page.waitForURL(/\/my-team/);
		await expect(page.getByRole('heading', { name: 'My Team' })).toBeVisible();
	});

	test('workspace page shows project cards and new project link', async ({ page }) => {
		await registerAndLogin(page, 'projlink');

		await page.getByLabel('Workspace name').fill('Test Org');
		await page.getByRole('button', { name: 'Create workspace' }).click();

		await page.waitForURL(/\/test-org/);
		await expect(page.getByText('No projects yet')).toBeVisible();
		await expect(page.getByText('New project')).toBeVisible();
	});
});
