import { test, expect } from '@playwright/test';
import { loginAs } from './helpers/auth';

test.describe('Cross-Session Live Polling Propagation', () => {
  test('Change made by technician in Session A reflects in Session B within 5 seconds without manual refresh', async ({
    browser,
  }) => {
    // 1. Context A: Technician
    const contextA = await browser.newContext();
    const pageA = await contextA.newPage();
    await loginAs(pageA, 'TECHNICIAN');

    // 2. Context B: Auditor (read-only observer)
    const contextB = await browser.newContext();
    const pageB = await contextB.newPage();
    await loginAs(pageB, 'AUDITOR');

    const uniqueId = Date.now().toString().slice(-6);
    const palletNo = `POLL-${uniqueId}`;
    const barcode = `BC-POLL-${uniqueId}`;
    const targetCell = 'D3';

    // Ensure D3 is clean in session A
    const cellA = pageA.locator(`.cell:has(.cell-code:text-is("${targetCell}"))`);
    const isOccupiedA = await cellA.evaluate((el) => el.classList.contains('cell-occupied'));
    if (isOccupiedA) {
      await cellA.click();
      await pageA.click('button:has-text("Unload Pallet to A1")');
      await pageA.click('button:has-text("Confirm Unload")');
      await expect(pageA.locator('.alert-success')).toBeVisible({ timeout: 5000 });
      await pageA.locator('.btn-icon[aria-label="Close details panel"]').click();
    }

    // In Session B, verify D3 is currently FREE
    const cellB = pageB.locator(`.cell:has(.cell-code:text-is("${targetCell}"))`);
    await expect(cellB).toHaveClass(/cell-free/, { timeout: 6000 });
    await expect(cellB).toContainText('FREE');

    // Session A: Technician loads pallet into D3
    await pageA.click('button:has-text("Load Pallet")');
    await pageA.selectOption('#destination-select', targetCell);
    await pageA.fill('#pallet-number-input', palletNo);
    await pageA.fill('#barcode-input', barcode);
    await pageA.fill('#item-name-input', 'Live Polling Test Box');
    await pageA.fill('#quantity-input', '18');
    await pageA.click('button:has-text("Submit Load Operation")');

    await expect(pageA.locator('.alert-success')).toBeVisible({ timeout: 6000 });

    // Session B: Observer WITHOUT clicking refresh or navigating
    // Within 5 seconds (refetchInterval=3500ms), Session B must turn OCCUPIED
    const startTime = Date.now();
    await expect(cellB).toHaveClass(/cell-occupied/, { timeout: 5000 });
    await expect(cellB).toContainText('OCCUPIED');
    await expect(cellB).toContainText(palletNo);
    const elapsedTime = Date.now() - startTime;

    console.log(`Cross-session polling verified: State updated in session B in ${elapsedTime}ms (<= 5000ms target).`);

    // Cleanup: Session A unloads the pallet
    await cellA.click();
    await pageA.click('button:has-text("Unload Pallet to A1")');
    await pageA.click('button:has-text("Confirm Unload")');
    await expect(pageA.locator('.alert-success')).toBeVisible({ timeout: 5000 });

    // Verify Session B sees it turn FREE within 5s
    await expect(cellB).toHaveClass(/cell-free/, { timeout: 5000 });
    await expect(cellB).toContainText('FREE');

    await contextA.close();
    await contextB.close();
  });
});
