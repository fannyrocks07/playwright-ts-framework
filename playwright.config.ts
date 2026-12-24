import { defineConfig, devices } from '@playwright/test';
import { env } from './config/env';

/**
 * Central Playwright configuration.
 * Every environment-dependent value comes from config/env.ts.
 * See https://playwright.dev/docs/test-configuration
 */
export default defineConfig({
  testDir: './tests',
  outputDir: './test-results',
  fullyParallel: true,
  forbidOnly: env.isCI, // fail the build if a test.only slips into a commit
  retries: env.isCI ? 2 : 0, // retries are a safety net in CI, not a way to hide bugs locally
  workers: env.isCI ? 2 : undefined,
  timeout: env.timeouts.test,

  expect: {
    timeout: env.timeouts.expect,
  },

  reporter: [
    ['list'],
    ['html', { outputFolder: 'reports/html', open: 'never' }],
    ['allure-playwright', { resultsDir: 'allure-results', detail: true, suiteTitle: true }],
    ...(env.isCI ? ([['github']] as const) : []),
  ],

  use: {
    // SauceDemo exposes stable `data-test` attributes → page.getByTestId('username')
    testIdAttribute: 'data-test',
    actionTimeout: env.timeouts.action,
    navigationTimeout: env.timeouts.navigation,
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
  },

  projects: [
    {
      // Framework self-tests (helpers, utils). No browser, runs in milliseconds.
      name: 'unit',
      testDir: './tests/unit',
    },
    {
      name: 'ui-chromium',
      testDir: './tests/ui',
      use: {
        ...devices['Desktop Chrome'],
        baseURL: env.ui.baseUrl,
        headless: env.browser.headless,
      },
    },
    // Uncomment to run the UI suite cross-browser:
    // { name: 'ui-firefox', testDir: './tests/ui', use: { ...devices['Desktop Firefox'], baseURL: env.ui.baseUrl } },
    // { name: 'ui-webkit',  testDir: './tests/ui', use: { ...devices['Desktop Safari'],  baseURL: env.ui.baseUrl } },
    {
      name: 'api',
      testDir: './tests/api',
      use: {
        baseURL: env.api.baseUrl,
        extraHTTPHeaders: {
          Accept: 'application/json',
          'Content-Type': 'application/json',
        },
      },
    },
  ],
});
