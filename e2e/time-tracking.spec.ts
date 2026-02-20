import { test, expect, type Page } from '@playwright/test';

async function setupTaskDetail(page: Page, suffix: string): Promise<void> {
	const email = `time-${suffix}-${Date.now()}@example.com`;
	await page.goto('/register');
	await page.getByLabel('Name').fill('Time Tester');
	await page.getByLabel('Email').fill(email);
	await page.getByLabel('Password').fill('testpassword123');
	await page.getByRole('button', { name: 'Create account' }).click();
	await expect(page).toHaveURL('/new-workspace');

	await page.getByLabel('Workspace name').fill(`ws-${suffix}`);
	await page.getByRole('button', { name: 'Create workspace' }).click();
	await page.waitForURL(new RegExp(`/ws-${suffix}`));

	await page.getByText('New project').click();
	await page.getByLabel('Project name').fill('Time Project');
	await page.getByRole('button', { name: 'Create project' }).click();
	await page.waitForURL(/\/projects\/time-project\/board/);

	// Create a task and navigate to its detail page
	await page.getByRole('button', { name: 'Add task to Backlog' }).click();
	await page.getByLabel('Title').fill('Timed task');
	await page.getByRole('dialog').getByRole('button', { name: 'Create' }).click();
	await expect(page.getByText('Timed task')).toBeVisible();
	await page.getByRole('link', { name: 'Timed task' }).click();
	await page.waitForURL(/\/tasks\//);
}

test.describe('Time Tracking', () => {
	test('start and stop a timer on a task', async ({ page }) => {
		await setupTaskDetail(page, 'timer');

		// Should see the Time Tracking section with "Start timer" button
		await expect(page.getByText('Time Tracking')).toBeVisible();
		await expect(page.getByRole('button', { name: 'Start timer' })).toBeVisible();

		// Start the timer
		await page.getByRole('button', { name: 'Start timer' }).click();

		// Timer should now be running — Stop buttons appear (global bar + task detail timer)
		await expect(page.getByRole('button', { name: 'Stop' }).first()).toBeVisible();

		// Stop the timer using the first Stop button (global bar)
		await page.getByRole('button', { name: 'Stop' }).first().click();

		// After stopping, Start timer button returns
		await expect(page.getByRole('button', { name: 'Start timer' })).toBeVisible();
		// A time entry should appear in the list (duration was very short, shown as seconds)
		await expect(page.getByText('Time tracked')).toBeVisible();
	});

	test('log time manually on a task', async ({ page }) => {
		await setupTaskDetail(page, 'manual');

		// Click "+ Log time" to show the form
		await page.getByText('+ Log time').click();
		await expect(page.getByRole('button', { name: 'Log time' })).toBeVisible();

		// Fill hours and zero out minutes
		await page.locator('[name="hours"]').fill('1');
		await page.locator('[name="minutes"]').fill('0');
		await page.getByRole('textbox', { name: 'Description (optional)' }).fill('Initial work');
		await page.getByRole('button', { name: 'Log time' }).click();

		// Entry should appear — 1h 0m format (shown in entry row, total, and sidebar)
		await expect(page.getByText('1h 0m').first()).toBeVisible();
		await expect(page.getByText('Initial work')).toBeVisible();
	});

	test('edit a time entry', async ({ page }) => {
		await setupTaskDetail(page, 'edit');

		// Log 2 hours first
		await page.getByText('+ Log time').click();
		await page.locator('[name="hours"]').fill('2');
		await page.locator('[name="minutes"]').fill('0');
		await page.getByRole('button', { name: 'Log time' }).click();
		await expect(page.getByText('2h 0m').first()).toBeVisible();

		// Hover over the entry to reveal the edit button
		const entryRow = page.locator('.group').filter({ hasText: '2h 0m' }).first();
		await entryRow.hover();
		await page.getByRole('button', { name: 'Edit time entry' }).click();

		// Edit form should appear — change hours to 3
		await expect(page.getByRole('button', { name: 'Save' })).toBeVisible();
		// The inline edit hours input (first spinbutton in the edit form)
		const editForm = page.locator('.border-primary-500\\/40');
		await editForm.getByRole('spinbutton').first().fill('3');
		await page.getByRole('button', { name: 'Save' }).click();

		// Updated entry should show 3h 0m
		await expect(page.getByText('3h 0m').first()).toBeVisible();
	});

	test('delete a time entry', async ({ page }) => {
		await setupTaskDetail(page, 'delete');

		// Log 1 hour
		await page.getByText('+ Log time').click();
		await page.locator('[name="hours"]').fill('1');
		await page.locator('[name="minutes"]').fill('0');
		await page.getByRole('button', { name: 'Log time' }).click();
		await expect(page.getByText('1h 0m').first()).toBeVisible();

		// Hover and delete
		const entryRow = page.locator('.group').filter({ hasText: '1h 0m' }).first();
		await entryRow.hover();
		await page.getByRole('button', { name: 'Delete time entry' }).click();

		// Entry should be gone; "No time logged yet" confirms the list is empty
		await expect(page.getByText('No time logged yet')).toBeVisible();
	});
});
