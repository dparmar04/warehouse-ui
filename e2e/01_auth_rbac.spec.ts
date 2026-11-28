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

  test('API role enforcement: Auditor POST load -> 403 and Technician GET dashboard -> 403', async ({
    request,
  }) => {
    const apiBase = process.env.VITE_API_BASE_URL || process.env.API_BASE_URL || 'http://127.0.0.1:8000';
    const auditorCreds = getCredentials('AUDITOR');
    const techCreds = getCredentials('TECHNICIAN');

    // 1. Auditor logs in via API
    const auditorLoginRes = await request.post(`${apiBase}/api/auth/login/`, {
      data: auditorCreds,
    });
    expect(auditorLoginRes.status()).toBe(200);
    const { access: auditorToken } = await auditorLoginRes.json();

    // Auditor attempts to POST to /api/warehouse/load/ -> Expect 403 Forbidden
    const auditorLoadRes = await request.post(`${apiBase}/api/warehouse/load/`, {
      headers: { Authorization: `Bearer ${auditorToken}` },
      data: {
        pallet_number: 'PAL-AUD-FORBIDDEN',
        barcode: 'BC-AUD-FORBIDDEN',
        item_name: 'Forbidden Cargo',
        quantity: 1,
        destination: 'C1',
      },
    });
    expect(auditorLoadRes.status()).toBe(403);

    // 2. Technician logs in via API
    const techLoginRes = await request.post(`${apiBase}/api/auth/login/`, {
      data: techCreds,
    });
    expect(techLoginRes.status()).toBe(200);
    const { access: techToken } = await techLoginRes.json();

    // Technician attempts GET on /api/dashboard/summary/ -> Expect 403 Forbidden
    const techDashRes = await request.get(`${apiBase}/api/dashboard/summary/`, {
      headers: { Authorization: `Bearer ${techToken}` },
    });
    expect(techDashRes.status()).toBe(403);
  });

  test('Security enforcement: Deactivated user JWT token is rejected with 401 Unauthorized', async ({
    request,
  }) => {
    const apiBase = process.env.VITE_API_BASE_URL || process.env.API_BASE_URL || 'http://127.0.0.1:8000';
    const adminCreds = getCredentials('ADMIN');
    const adminLoginRes = await request.post(`${apiBase}/api/auth/login/`, {
      data: adminCreds,
    });
    expect(adminLoginRes.status()).toBe(200);
    const { access: adminToken } = await adminLoginRes.json();

    // 1. Admin creates a new user
    const tempUser = `temp_deact_${Date.now()}`;
    const createRes = await request.post(`${apiBase}/api/users/`, {
      headers: { Authorization: `Bearer ${adminToken}` },
      data: {
        username: tempUser,
        password: 'TempPassword123!',
        role: 'TECHNICIAN',
      },
    });
    expect(createRes.status()).toBe(201);
    const createdUserData = await createRes.json();
    const tempUserId = createdUserData.id;

    // 2. New user logs in and receives token
    const userLoginRes = await request.post(`${apiBase}/api/auth/login/`, {
      data: { username: tempUser, password: 'TempPassword123!' },
    });
    expect(userLoginRes.status()).toBe(200);
    const { access: userToken } = await userLoginRes.json();

    // Verify token works while active
    const meRes = await request.get(`${apiBase}/api/auth/me/`, {
      headers: { Authorization: `Bearer ${userToken}` },
    });
    expect(meRes.status()).toBe(200);

    // 3. Admin deactivates the user
    const deactivateRes = await request.delete(`${apiBase}/api/users/${tempUserId}/`, {
      headers: { Authorization: `Bearer ${adminToken}` },
    });
    expect(deactivateRes.status()).toBe(200);

    // 4. Token must now be rejected with 401 Unauthorized
    const rejectedRes = await request.get(`${apiBase}/api/auth/me/`, {
      headers: { Authorization: `Bearer ${userToken}` },
    });
    expect(rejectedRes.status()).toBe(401);
  });
});
