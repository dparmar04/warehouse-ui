import { test, expect } from '@playwright/test';
import { loginAs } from './helpers/auth';

test.describe('Warehouse Map, Load & Unload Operations', () => {
  test('5x5 floor map renders 25 locations with A1 transfer point and green/red indicators', async ({ page }) => {
    await loginAs(page, 'TECHNICIAN');

    // Grid container should be visible
    await expect(page.locator('.grid-container')).toBeVisible();

    // 25 location cells should be present
    const cells = page.locator('.cell');
    await expect(cells).toHaveCount(25);

    // A1 must be distinct transfer point
    const a1Cell = page.locator('.cell-transfer');
    await expect(a1Cell).toBeVisible();
    await expect(a1Cell).toContainText('A1');
    await expect(a1Cell).toContainText('TRANSFER POINT');

    // Legend must be visible
    await expect(page.locator('.grid-legend')).toBeVisible();
    await expect(page.locator('.grid-legend')).toContainText('Free Storage Location');
    await expect(page.locator('.grid-legend')).toContainText('Occupied Storage Location');
    await expect(page.locator('.grid-legend')).toContainText('A1 Transfer Point');
  });

  test('Technician loads pallet into free storage cell, cell updates to OCCUPIED with pallet details', async ({
    page,
  }) => {
    await loginAs(page, 'TECHNICIAN');

    const uniqueId = Date.now().toString().slice(-6);
    const palletNo = `PAL-PW-${uniqueId}`;
    const barcode = `BC-PW-${uniqueId}`;
    const targetCell = 'C2';

    // Ensure cell is free first; if occupied, unload it
    const cellBtn = page.locator(`.cell:has(.cell-code:text-is("${targetCell}"))`);
    const isOccupied = await cellBtn.evaluate((el) => el.classList.contains('cell-occupied'));
    if (isOccupied) {
      await cellBtn.click();
      await page.click('button:has-text("Unload Pallet to A1")');
      await page.click('button:has-text("Confirm Unload")');
      await expect(page.locator('.alert-success')).toBeVisible({ timeout: 5000 });
      await page.locator('.btn-icon[aria-label="Close details panel"]').click();
    }

    // Open Load Pallet dialog
    await page.click('button:has-text("Load Pallet")');
    await expect(page.locator('#modal-title')).toBeVisible();

    // Fill form
    await page.selectOption('#destination-select', targetCell);
    await page.fill('#pallet-number-input', palletNo);
    await page.fill('#barcode-input', barcode);
    await page.fill('#item-name-input', 'Test Playwright Cargo');
    await page.fill('#quantity-input', '42');

    // Submit
    await page.click('button:has-text("Submit Load Operation")');

    // Verify success alert
    await expect(page.locator('.alert-success')).toBeVisible({ timeout: 6000 });
    await expect(page.locator('.alert-success')).toContainText(`Pallet ${palletNo} successfully loaded into ${targetCell}`);

    // Verify cell is now OCCUPIED with pallet number tag
    await expect(cellBtn).toHaveClass(/cell-occupied/);
    await expect(cellBtn).toContainText('OCCUPIED');
    await expect(cellBtn).toContainText(palletNo);

    // Click cell to inspect drawer details
    await cellBtn.click();
    const drawer = page.locator('.drawer-content');
    await expect(drawer).toBeVisible();
    await expect(drawer).toContainText(palletNo);
    await expect(drawer).toContainText(barcode);
    await expect(drawer).toContainText('Test Playwright Cargo');
    await expect(drawer).toContainText('42');

    // Clean up: unload the pallet
    await page.click('button:has-text("Unload Pallet to A1")');
    await page.click('button:has-text("Confirm Unload")');
    await expect(page.locator('.alert-success')).toBeVisible({ timeout: 6000 });

    // Cell should now be FREE
    await expect(cellBtn).toHaveClass(/cell-free/);
    await expect(cellBtn).toContainText('FREE');
  });

  test('Load failure validation: occupied destination returns 409 error', async ({ page }) => {
    await loginAs(page, 'TECHNICIAN');

    // B2 is seeded as active pallet
    const b2Cell = page.locator(`.cell:has(.cell-code:text-is("B2"))`);
    await expect(b2Cell).toHaveClass(/cell-occupied/);

    await page.click('button:has-text("Load Pallet")');
    await page.selectOption('#destination-select', 'B2');
    await page.fill('#pallet-number-input', `PAL-FAIL-${Date.now()}`);
    await page.fill('#barcode-input', `BC-FAIL-${Date.now()}`);
    await page.fill('#item-name-input', 'Collision Test Item');
    await page.fill('#quantity-input', '5');
    await page.click('button:has-text("Submit Load Operation")');

    // Should display 409 conflict error
    const errorAlert = page.locator('.alert-error').first();
    await expect(errorAlert).toBeVisible();
    await expect(errorAlert).toContainText('already occupied');

    await page.click('.btn-icon[aria-label="Close dialog"]');
  });

  test('Load failure validation: duplicate pallet number returns 409 error', async ({ page }) => {
    await loginAs(page, 'TECHNICIAN');

    // Attempt to load existing active pallet PAL-1001 into free storage cell B1
    await page.click('button:has-text("Load Pallet")');
    await page.selectOption('#destination-select', 'B1');
    await page.fill('#pallet-number-input', 'PAL-1001');
    await page.fill('#barcode-input', `BC-DUP-${Date.now()}`);
    await page.fill('#item-name-input', 'Duplicate Cargo');
    await page.fill('#quantity-input', '5');
    await page.click('button:has-text("Submit Load Operation")');

    // Error alert should show 409 duplicate conflict
    const errorAlert = page.locator('.alert-error').first();
    await expect(errorAlert).toBeVisible();
    await expect(errorAlert).toContainText('already active in stock');
    await page.click('.btn-icon[aria-label="Close dialog"]');
  });

  test('Load validation: A1 transfer point is not loadable as storage destination', async ({ page }) => {
    await loginAs(page, 'TECHNICIAN');
    await page.click('button:has-text("Load Pallet")');

    // Verify A1 option does not exist in destination dropdown
    const a1Option = page.locator('#destination-select option[value="A1"]');
    await expect(a1Option).toHaveCount(0);

    await page.click('.btn-icon[aria-label="Close dialog"]');
  });
});
