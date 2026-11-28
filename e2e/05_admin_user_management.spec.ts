import { test, expect } from '@playwright/test';
import { loginAs } from './helpers/auth';

test.describe('Admin User Administration', () => {
  test('Admin creates a new user with TECHNICIAN role and that user can log in immediately', async ({
    page,
    browser,
  }) => {
    await loginAs(page, 'ADMIN');

    await page.goto('/admin/users');
    await expect(page.locator('h1')).toContainText('User Access & Account Administration');

    const uniqueUser = `tech_e2e_${Date.now().toString().slice(-5)}`;
    const userPassword = 'TestPassword1234!';

    // Open create user dialog
    await page.click('button:has-text("Create User")');
    await expect(page.locator('.modal-title:has-text("Create New System User")')).toBeVisible();

    await page.fill('input[placeholder="e.g. operator_dave"]', uniqueUser);
    await page.fill('input[placeholder="Minimum 12 characters"]', userPassword);
    await page.selectOption('select', 'TECHNICIAN');
    await page.click('button:has-text("Create Account")');

    // Success feedback and user appears in table
    await expect(page.locator('.alert-success')).toBeVisible({ timeout: 6000 });
    await expect(page.locator(`td:has-text("${uniqueUser}")`)).toBeVisible();

    // Verify the newly created user can log in in a fresh browser context
    const userContext = await browser.newContext();
    const userPage = await userContext.newPage();
    await userPage.goto('/login');
    await userPage.fill('#username', uniqueUser);
    await userPage.fill('#password', userPassword);
    await userPage.click('button[type="submit"]');

    await userPage.waitForURL((url) => !url.pathname.includes('/login'), { timeout: 10000 });
    await expect(userPage.locator('.user-name')).toContainText(uniqueUser);
    await expect(userPage.locator('.badge-technician')).toBeVisible();

    await userContext.close();
  });
});
