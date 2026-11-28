import { Page, expect } from '@playwright/test';

export type TestRole = 'ADMIN' | 'AUDITOR' | 'TECHNICIAN';

export function getCredentials(role: TestRole): { username: string; password: string } {
  let usernameEnv: string | undefined;
  let passwordEnv: string | undefined;
  let defaultUsername: string;

  switch (role) {
    case 'ADMIN':
      usernameEnv = process.env.EVAL_ADMIN_USERNAME;
      passwordEnv = process.env.EVAL_ADMIN_PASSWORD || 'TestAdminPassword1234!';
      defaultUsername = 'demo_admin';
      break;
    case 'AUDITOR':
      usernameEnv = process.env.EVAL_AUDITOR_USERNAME;
      passwordEnv = process.env.EVAL_AUDITOR_PASSWORD || 'TestAuditorPassword1234!';
      defaultUsername = 'demo_auditor';
      break;
    case 'TECHNICIAN':
      usernameEnv = process.env.EVAL_TECHNICIAN_USERNAME;
      passwordEnv = process.env.EVAL_TECHNICIAN_PASSWORD || 'TestTechPassword1234!';
      defaultUsername = 'demo_technician';
      break;
  }

  const username = usernameEnv || defaultUsername;
  const password = passwordEnv;

  if (!password) {
    throw new Error(
      `Missing required evaluation environment variable EVAL_${role}_PASSWORD. ` +
        `Please set EVAL_${role}_PASSWORD in your shell or .env before running tests.`
    );
  }

  return { username, password };
}

export async function loginAs(page: Page, role: TestRole): Promise<{ username: string }> {
  const { username, password } = getCredentials(role);

  await page.goto('/login');
  await page.waitForSelector('#username');

  await page.fill('#username', username);
  await page.fill('#password', password);
  await page.click('button[type="submit"]');

  // Wait for redirect away from login page and for user profile to appear
  await page.waitForURL((url) => !url.pathname.includes('/login'), { timeout: 10000 });
  await expect(page.locator('.user-name')).toContainText(username);

  return { username };
}
