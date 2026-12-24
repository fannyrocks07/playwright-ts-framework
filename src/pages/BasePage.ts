import { expect, type Locator, type Page } from '@playwright/test';

/**
 * Base class for every Page Object.
 *
 * Rules of thumb for this framework:
 *  - Page Objects expose user intentions (login, addToCart), not raw clicks.
 *  - Locators are declared once, as readonly fields.
 *  - No hard waits (page.waitForTimeout). Rely on Playwright auto-waiting
 *    and web-first assertions (expect(locator).toBeVisible()).
 *  - Assertions about business rules live in tests; Page Objects may only
 *    assert that the page itself is loaded (see `expectLoaded`).
 */
export abstract class BasePage {
  /** Relative path of the page, resolved against `baseURL`. */
  protected abstract readonly path: string;

  constructor(protected readonly page: Page) {}

  async goto(): Promise<void> {
    await this.page.goto(this.path);
    await this.expectLoaded();
  }

  /** Each page defines what "loaded" means (a unique, stable element). */
  abstract expectLoaded(): Promise<void>;

  async expectUrlContains(fragment: string | RegExp): Promise<void> {
    const pattern = typeof fragment === 'string' ? new RegExp(escapeRegExp(fragment)) : fragment;
    await expect(this.page).toHaveURL(pattern);
  }

  protected byTestId(id: string): Locator {
    return this.page.getByTestId(id);
  }
}

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}
