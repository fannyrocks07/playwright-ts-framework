import { expect, type APIRequestContext, type APIResponse } from '@playwright/test';

/**
 * Base class for API clients (the API equivalent of a Page Object).
 * Clients wrap endpoints and return typed bodies; tests own the assertions
 * about business rules.
 */
export abstract class BaseApiClient {
  constructor(protected readonly request: APIRequestContext) {}

  /** Parses JSON and fails with a readable message if the status is not the expected one. */
  protected async json<T>(response: APIResponse, expectedStatus = 200): Promise<T> {
    expect(
      response.status(),
      `${response.url()} → expected HTTP ${expectedStatus}, got ${response.status()}: ${await safeText(response)}`,
    ).toBe(expectedStatus);
    return (await response.json()) as T;
  }

  protected async expectStatus(response: APIResponse, expected: number): Promise<void> {
    expect(
      response.status(),
      `${response.url()} → expected HTTP ${expected}, got ${response.status()}: ${await safeText(response)}`,
    ).toBe(expected);
  }
}

async function safeText(response: APIResponse): Promise<string> {
  try {
    return (await response.text()).slice(0, 500);
  } catch {
    return '<unreadable body>';
  }
}
