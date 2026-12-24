import { test, expect } from '@fixtures';
import { isTokenResponse } from '@api/AuthClient';
import { retry } from '@utils/retry';

test.describe('Auth API', { tag: '@api' }, () => {
  test('valid credentials return a token', { tag: '@smoke' }, async ({ authClient, env }) => {
    // Restful-Booker runs on a free host that can cold-start: retry the call,
    // not the assertion. 4xx errors would still fail fast via `shouldRetry`.
    const body = await retry(() => authClient.createToken({ username: env.api.username, password: env.api.password }), {
      attempts: 3,
      initialDelayMs: 1_000,
    });

    expect(isTokenResponse(body), `Unexpected body: ${JSON.stringify(body)}`).toBe(true);
    if (isTokenResponse(body)) {
      expect(body.token).toMatch(/^\w{10,}$/);
    }
  });

  test('invalid credentials return "Bad credentials"', async ({ authClient }) => {
    const body = await authClient.createToken({ username: 'admin', password: 'wrong' });

    expect(body).toEqual({ reason: 'Bad credentials' });
  });
});
