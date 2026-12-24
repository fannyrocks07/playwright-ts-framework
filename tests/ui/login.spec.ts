import { test, expect } from '@fixtures';
import { users, loginErrors } from '@data/users';

test.describe('Login', { tag: '@login' }, () => {
  test.beforeEach(async ({ loginPage }) => {
    await loginPage.goto();
  });

  test('standard user can log in and sees the inventory', { tag: '@smoke' }, async ({ loginPage, inventoryPage }) => {
    await loginPage.login(users.standard.username, users.standard.password);

    await inventoryPage.expectLoaded();
    await expect(inventoryPage.inventoryItems).not.toHaveCount(0);
  });

  test('locked out user gets a clear error', async ({ loginPage, page }) => {
    await loginPage.login(users.lockedOut.username, users.lockedOut.password);

    await loginPage.expectError(loginErrors.lockedOut);
    await expect(page).not.toHaveURL(/inventory/);
  });

  test('invalid credentials are rejected', async ({ loginPage }) => {
    await loginPage.login(users.invalid.username, users.invalid.password);

    await loginPage.expectError(loginErrors.invalidCredentials);
  });

  // Data-driven: one test per row, each reported separately.
  const missingFields = [
    { case: 'empty username', username: '', password: 'secret_sauce', error: loginErrors.usernameRequired },
    { case: 'empty password', username: 'standard_user', password: '', error: loginErrors.passwordRequired },
  ];

  for (const { case: name, username, password, error } of missingFields) {
    test(`validation: ${name}`, async ({ loginPage }) => {
      await loginPage.login(username, password);
      await loginPage.expectError(error);
    });
  }
});

test.describe('Logout', { tag: '@login' }, () => {
  test('logged in user can log out', async ({ loggedInInventoryPage, loginPage }) => {
    await loggedInInventoryPage.logout();

    await loginPage.expectLoaded();
  });

  test('inventory is protected when not logged in', async ({ page, loginPage }) => {
    await page.goto('/inventory.html');

    await loginPage.expectError(/You can only access '\/inventory.html' when you are logged in/);
  });
});
