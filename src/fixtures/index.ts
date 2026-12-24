import { test as base, expect } from '@playwright/test';
import { env, type Env } from '../../config/env';
import { LoginPage } from '../pages/LoginPage';
import { InventoryPage } from '../pages/InventoryPage';
import { AuthClient } from '../api/AuthClient';
import { BookingClient } from '../api/BookingClient';

/**
 * Custom fixtures. Tests import `test` and `expect` from here, never from
 * '@playwright/test' directly, so every spec gets Page Objects and API
 * clients injected and lazily created (only when a test asks for them).
 */
type Fixtures = {
  env: Env;
  loginPage: LoginPage;
  inventoryPage: InventoryPage;
  /** Inventory page already authenticated with the default user. */
  loggedInInventoryPage: InventoryPage;
  authClient: AuthClient;
  bookingClient: BookingClient;
};

export const test = base.extend<Fixtures>({
  // eslint-disable-next-line no-empty-pattern
  env: async ({}, use) => {
    await use(env);
  },

  loginPage: async ({ page }, use) => {
    await use(new LoginPage(page));
  },

  inventoryPage: async ({ page }, use) => {
    await use(new InventoryPage(page));
  },

  loggedInInventoryPage: async ({ loginPage, inventoryPage, env }, use) => {
    await loginPage.goto();
    await loginPage.login(env.ui.username, env.ui.password);
    await inventoryPage.expectLoaded();
    await use(inventoryPage);
  },

  // `request` is Playwright's built-in APIRequestContext, already bound to the project's baseURL.
  authClient: async ({ request }, use) => {
    await use(new AuthClient(request));
  },

  bookingClient: async ({ request }, use) => {
    await use(new BookingClient(request));
  },
});

export { expect };
