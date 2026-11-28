import { defineConfig, devices } from '@playwright/test';

/**
 * Playwright configuration for Warehouse Management System E2E suite.
 * Evaluator conventions:
 * - NO webServer block (evaluator runs UI and API separately beforehand).
 * - Full JSON reporter outputting to process.env.PLAYWRIGHT_JSON_OUTPUT_FILE.
 * - Base URL read from UI_BASE_URL or BASE_URL (fallback to http://127.0.0.1:5173).
 * - Chromium project.
 */
const baseURL = process.env.UI_BASE_URL || process.env.BASE_URL || 'http://127.0.0.1:5173';
const outputFile = process.env.PLAYWRIGHT_JSON_OUTPUT_FILE || 'test-results/results.json';

export default defineConfig({
  testDir: './e2e',
  fullyParallel: false,
  workers: 1, // Single worker avoids test data race conditions against shared warehouse state
  retries: 0,
  timeout: 30000,
  expect: {
    timeout: 5000,
  },
  reporter: [
    ['list'],
    ['json', { outputFile }],
  ],
  use: {
    baseURL,
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
    video: 'off',
  },
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
    },
  ],
});
