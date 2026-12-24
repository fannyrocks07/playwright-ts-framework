import { expect, type APIRequestContext, type APIResponse } from '@playwright/test';

export abstract class BaseApiClient {
  constructor(protected readonly request: APIRequestContext) {}

  protected async json<T>(response: APIResponse, expectedStatus = 200): Promise<T> {
    await this.expectStatus(response, expectedStatus);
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
