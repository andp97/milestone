import { test, expect, type Page } from '@playwright/test';

async function setupProject(page: Page, suffix: string): Promise<void> {
	const email = `ms-${suffix}-${Date.now()}@example.com`;
	await page.goto('/register');
	await page.getByLabel('Name').fill('Milestone Tester');
	await page.getByLabel('Email').fill(email);
	await page.getByLabel('Password').fill('testpassword123');
	await page.getByRole('button', { name: 'Create account' }).click();
	await expect(page).toHaveURL('/new-workspace');

	await page.getByLabel('Workspace name').fill(`ws-${suffix}`);
	await page.getByRole('button', { name: 'Create workspace' }).click();
	await page.waitForURL(new RegExp(`/ws-${suffix}`));

	await page.getByText('New project').click();
	await page.getByLabel('Project name').fill('MS Project');
	await page.getByRole('button', { name: 'Create project' }).click();
	await page.waitForURL(/\/projects\/ms-project\/board/);
}

test.describe('Milestones', () => {
	test('create a milestone', async ({ page }) => {
		await setupProject(page, 'createmile');

		await page.getByRole('link', { name: 'Milestones' }).click();
		await page.waitForURL(/\/milestones/);

		await expect(page.getByText('No milestones yet')).toBeVisible();

		await page.getByRole('button', { name: 'New milestone' }).click();
		await expect(page.getByRole('heading', { name: 'New Milestone' })).toBeVisible();

		await page.getByLabel('Name').fill('v1.0 Release');
		await page.getByRole('dialog').getByRole('button', { name: 'Create' }).click();

		// Milestone should appear
		await expect(page.getByText('v1.0 Release')).toBeVisible();
		await expect(page.getByText('0/0 tasks')).toBeVisible();
	});
});
