import { test, expect } from '@playwright/test';
import { retry, RetryError } from '@utils/retry';

// Fast, browser-less tests for framework utilities.
test.describe('retry helper', { tag: '@unit' }, () => {
  test('returns as soon as the function succeeds', async () => {
    let calls = 0;
    const result = await retry(
      async () => {
        calls++;
        if (calls < 3) throw new Error('not yet');
        return 'ok';
      },
      { attempts: 5, initialDelayMs: 1 },
    );

    expect(result).toBe('ok');
    expect(calls).toBe(3);
  });

  test('throws RetryError with the last error after all attempts', async () => {
    let calls = 0;
    const failing = retry(
      async () => {
        calls++;
        throw new Error(`boom ${calls}`);
      },
      { attempts: 2, initialDelayMs: 1 },
    );

    await expect(failing).rejects.toThrow(RetryError);
    await expect(failing).rejects.toThrow('boom 2');
    expect(calls).toBe(2);
  });

  test('stops early when shouldRetry returns false', async () => {
    let calls = 0;
    await expect(
      retry(
        async () => {
          calls++;
          throw new Error('400 Bad Request');
        },
        { attempts: 5, initialDelayMs: 1, shouldRetry: (e) => !String(e).includes('400') },
      ),
    ).rejects.toThrow(RetryError);

    expect(calls).toBe(1);
  });
});
