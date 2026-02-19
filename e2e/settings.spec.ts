import { test, expect, type Page } from '@playwright/test';

async function setupProjectBoard(page: Page, suffix: string): Promise<void> {
	const email = `settings-${suffix}-${Date.now()}@example.com`;
	await page.goto('/register');
	await page.getByLabel('Name').fill('Settings Tester');
	await page.getByLabel('Email').fill(email);
	await page.getByLabel('Password').fill('testpassword123');
	await page.getByRole('button', { name: 'Create account' }).click();
	await expect(page).toHaveURL('/new-workspace');

	await page.getByLabel('Workspace name').fill(`ws-${suffix}`);
	await page.getByRole('button', { name: 'Create workspace' }).click();
	await page.waitForURL(new RegExp(`/ws-${suffix}`));

	await page.getByText('New project').click();
	await page.getByLabel('Project name').fill('Settings Project');
	await page.getByRole('button', { name: 'Create project' }).click();
	await page.waitForURL(/\/projects\/settings-project\/board/);
}

test.describe('Project Settings', () => {
	test('toggle project public board does not 500', async ({ page }) => {
		await setupProjectBoard(page, 'pub');

		// Navigate to settings
		await page.getByRole('link', { name: 'Settings', exact: true }).click();
		await page.waitForURL(/\/settings/);

		await expect(page.getByText('Project Settings')).toBeVisible();
		await expect(page.getByRole('button', { name: 'Enable public board' })).toBeVisible();

		// Click to enable public board — should NOT get a 500 error
		await page.getByRole('button', { name: 'Enable public board' }).click();

		// Page should stay on settings and show "Disable public board" (toggle worked)
		await expect(page).toHaveURL(/\/settings/);
		await expect(page.getByRole('button', { name: 'Disable public board' })).toBeVisible();
	});

	test('create task via board dialog works end-to-end', async ({ page }) => {
		await setupProjectBoard(page, 'task');

		// Open create dialog from the Backlog column
		await page.getByRole('button', { name: 'Add task to Backlog' }).click();
		await expect(page.getByRole('heading', { name: 'New Task' })).toBeVisible();

		// Fill in the task title and submit
		await page.getByLabel('Title').fill('Bug fix task');
		await page.getByRole('dialog').getByRole('button', { name: 'Create' }).click();

		// Dialog should close and task should appear on board
		await expect(page.getByRole('heading', { name: 'New Task' })).not.toBeVisible();
		await expect(page.getByText('Bug fix task')).toBeVisible();
	});
});
