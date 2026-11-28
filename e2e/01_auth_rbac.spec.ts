import { test, expect } from '@playwright/test';
import { loginAs, getCredentials } from './helpers/auth';

test.describe('Authentication & Role-Based Access Control', () => {
  test('Login fails with invalid password showing generic error without user enumeration', async ({ page }) => {
    await page.goto('/login');
    await page.fill('#username', 'nonexistent_user');
    await page.fill('#password', 'WrongPassword123!');
    await page.click('button[type="submit"]');

    const alert = page.locator('[role="alert"]');
    await expect(alert).toBeVisible();
    await expect(alert).toContainText('Invalid username or password.');

    // Existing user with wrong password
    const adminCreds = getCredentials('ADMIN');
    await page.fill('#username', adminCreds.username);
    await page.fill('#password', 'WrongPassword123!');
    await page.click('button[type="submit"]');

    await expect(alert).toBeVisible();
    await expect(alert).toContainText('Invalid username or password.');
  });

  test('Admin user logs in and can access all sections including admin and dashboard', async ({ page }) => {
    await loginAs(page, 'ADMIN');

    // Admin should see all navigation links
    await expect(page.locator('a:has-text("Warehouse Map")').first()).toBeVisible();
    await expect(page.locator('a:has-text("Shuttle Status")').first()).toBeVisible();
    await expect(page.locator('a:has-text("Auditor Dashboard")').first()).toBeVisible();
    await expect(page.locator('a:has-text("User Management")').first()).toBeVisible();

    // Verify Admin can visit /admin/users
    await page.goto('/admin/users');
    await expect(page.locator('h1')).toContainText('User Access & Account Administration');
  });

  test('Auditor user logs in and sees read-only dashboard but not user management or load buttons', async ({
    page,
  }) => {
    await loginAs(page, 'AUDITOR');

    // Auditor sees Map, Shuttle, Dashboard; NOT User Management
    await expect(page.locator('a:has-text("Auditor Dashboard")').first()).toBeVisible();
    await expect(page.locator('a:has-text("User Management")')).toHaveCount(0);

    // Auditor on map page should NOT see "Load Pallet" button
    await expect(page.locator('button:has-text("Load Pallet")')).toHaveCount(0);

    // Navigating directly to /admin/users redirects to /
    await page.goto('/admin/users');
    await page.waitForURL((url) => !url.pathname.includes('/admin/users'));
  });

  test('Technician user logs in and sees Load/Unload but cannot access Auditor Dashboard or Users', async ({
    page,
  }) => {
    await loginAs(page, 'TECHNICIAN');

    // Technician sees Map, Shuttle; NOT Dashboard, NOT User Management
    await expect(page.locator('a:has-text("Auditor Dashboard")')).toHaveCount(0);
    await expect(page.locator('a:has-text("User Management")')).toHaveCount(0);

    // Technician DOES see "Load Pallet" button on map
    await expect(page.locator('button:has-text("Load Pallet")')).toBeVisible();

    // Direct navigation to /dashboard redirects to /
    await page.goto('/dashboard');
    await page.waitForURL((url) => !url.pathname.includes('/dashboard'));
  });
});
