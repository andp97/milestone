import { test, expect } from '@playwright/test';

test.describe('Authentication', () => {
	const testUser = {
		name: 'Test User',
		email: `test-${Date.now()}@example.com`,
		password: 'testpassword123'
	};

	test('register a new user', async ({ page }) => {
		await page.goto('/register');
		await expect(page.getByRole('heading', { name: 'Create an account' })).toBeVisible();

		await page.getByLabel('Name').fill(testUser.name);
		await page.getByLabel('Email').fill(testUser.email);
		await page.getByLabel('Password').fill(testUser.password);
		await page.getByRole('button', { name: 'Create account' }).click();

		// Should redirect to new-workspace (no workspaces yet)
		await expect(page).toHaveURL('/new-workspace');
		await expect(page.getByRole('heading', { name: 'Create a workspace' })).toBeVisible();
	});

	test('login with existing user', async ({ page }) => {
		const email = `login-${Date.now()}@example.com`;

		// Register first
		await page.goto('/register');
		await page.getByLabel('Name').fill(testUser.name);
		await page.getByLabel('Email').fill(email);
		await page.getByLabel('Password').fill(testUser.password);
		await page.getByRole('button', { name: 'Create account' }).click();
		await expect(page).toHaveURL('/new-workspace');

		// Clear session cookie to simulate logout
		await page.context().clearCookies();

		// Now navigate to login and sign in
		await page.goto('/login');
		await expect(page.getByRole('heading', { name: 'Welcome back' })).toBeVisible();
		await page.getByLabel('Email').fill(email);
		await page.getByLabel('Password').fill(testUser.password);
		await page.getByRole('button', { name: 'Sign in' }).click();

		// Should be redirected away from login (to workspace or new-workspace)
		await expect(page).not.toHaveURL('/login');
	});

	test('login with invalid credentials shows error', async ({ page }) => {
		await page.goto('/login');
		await page.getByLabel('Email').fill('nonexistent@example.com');
		await page.getByLabel('Password').fill('wrongpassword');
		await page.getByRole('button', { name: 'Sign in' }).click();

		await expect(page.getByText('Invalid email or password')).toBeVisible();
	});

	test('register with short password shows error', async ({ page }) => {
		await page.goto('/register');
		await page.getByLabel('Name').fill('Short Pass');
		await page.getByLabel('Email').fill('short@example.com');
		await page.getByLabel('Password').fill('short');
		await page.getByRole('button', { name: 'Create account' }).click();

		await expect(page.getByText('Password must be at least 8 characters')).toBeVisible();
	});

	test('unauthenticated user is redirected to login', async ({ page }) => {
		await page.goto('/');
		await expect(page).toHaveURL('/login');
	});
});
