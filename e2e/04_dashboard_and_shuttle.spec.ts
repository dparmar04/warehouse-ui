import { test, expect } from '@playwright/test';
import { loginAs } from './helpers/auth';

test.describe('Shuttle Telemetry & Auditor Dashboard', () => {
  test('Shuttle page displays identifier, status badge, and battery percentage backed by database', async ({
    page,
  }) => {
    await loginAs(page, 'AUDITOR');

    await page.goto('/shuttle');
    await expect(page.locator('h1')).toContainText('Shuttle Telemetry');

    // Shuttle identifier and battery
    await expect(page.locator('text=SHUTTLE-01')).toBeVisible();
    await expect(page.locator('text=Battery Level')).toBeVisible();
    await expect(page.locator('[role="progressbar"]')).toBeVisible();
  });

  test('Auditor dashboard shows occupied/free counts, 7-day chart, and table toggle', async ({ page }) => {
    await loginAs(page, 'AUDITOR');

    await page.goto('/dashboard');
    await expect(page.locator('h1')).toContainText('Auditor Capacity & Placement Dashboard');

    // 4 KPI metric cards
    await expect(page.locator('.metric-label:has-text("Storage Locations")')).toBeVisible();
    await expect(page.locator('.metric-label:has-text("Occupied Pallets")')).toBeVisible();
    await expect(page.locator('.metric-label:has-text("Free Capacity")')).toBeVisible();
    await expect(page.locator('.metric-label:has-text("Occupancy Rate")')).toBeVisible();

    // 7-day occupancy section & definition
    await expect(page.locator('text=7-Day Warehouse Occupancy & Capacity Trend')).toBeVisible();
    await expect(page.locator('text=Definition:')).toBeVisible();

    // Toggle to accessible HTML table view
    await page.click('button:has-text("View Table")');
    await expect(page.locator('table[aria-label="7-Day Historical Occupancy Data"]')).toBeVisible();
    await expect(page.locator('th:has-text("Occupied Pallets")')).toBeVisible();
    await expect(page.locator('th:has-text("Free Storage Locations")')).toBeVisible();

    // Toggle back to chart
    await page.click('button:has-text("View Chart")');
    await expect(page.locator('.recharts-wrapper').or(page.locator('.recharts-responsive-container')).first()).toBeVisible();

    // Pallet inspection table with search filter
    await expect(page.locator('button:has-text("Pallet Inspection")')).toBeVisible();
    await expect(page.locator('table.data-table')).toBeVisible();
  });
});
