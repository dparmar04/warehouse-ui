import { test, expect } from '@playwright/test';
import { loginAs } from './helpers/auth';

test.describe('Mobile Viewport & Responsive Design', () => {
  test.use({ viewport: { width: 360, height: 740 } });

  test('Application is usable on small mobile screens (360px viewport) with responsive grid and drawer', async ({
    page,
  }) => {
    await loginAs(page, 'TECHNICIAN');

    // Navbar displays mobile hamburger button
    await expect(page.locator('.mobile-menu-btn')).toBeVisible();

    // Grid fits or is horizontally scrollable with tap targets >= 40px
    const cell = page.locator('.cell').first();
    await expect(cell).toBeVisible();
    const box = await cell.boundingBox();
    expect(box).not.toBeNull();
    if (box) {
      expect(box.height).toBeGreaterThanOrEqual(40);
    }

    // Tapping a cell opens the details drawer cleanly
    await cell.click();
    const drawer = page.locator('.drawer-content');
    await expect(drawer).toBeVisible();

    // Close button works
    await page.click('.btn-icon[aria-label="Close details panel"]');
    await expect(drawer).not.toBeVisible();
  });
});
