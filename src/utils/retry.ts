/**
 * Generic retry helper with exponential backoff.
 *
 * When to use it:
 *   - Flaky *infrastructure* outside the app under test: a cold-starting API,
 *     eventual consistency in a backend, a rate-limited third party.
 *
 * When NOT to use it:
 *   - Waiting for UI elements → Playwright already auto-waits; use
 *     `await expect(locator).toBeVisible()`.
 *   - Polling a value until it matches → prefer `expect.poll(...)` or
 *     `expect(async () => {...}).toPass()`, which integrate with reports.
 *   - Hiding a real product bug. If it needs a retry, document why.
 */
export interface RetryOptions {
  /** Total attempts, including the first one. Default: 3 */
  attempts?: number;
  /** Delay before the 2nd attempt, in ms. Default: 500 */
  initialDelayMs?: number;
  /** Multiplier applied to the delay after each failure. Default: 2 */
  backoffFactor?: number;
  /** Upper bound for a single delay, in ms. Default: 5000 */
  maxDelayMs?: number;
  /** Return false to stop retrying immediately (e.g. on a 4xx). Default: always retry */
  shouldRetry?: (error: unknown, attempt: number) => boolean;
  /** Hook for logging. */
  onRetry?: (error: unknown, attempt: number, nextDelayMs: number) => void;
}

export async function retry<T>(fn: (attempt: number) => Promise<T>, options: RetryOptions = {}): Promise<T> {
  const {
    attempts = 3,
    initialDelayMs = 500,
    backoffFactor = 2,
    maxDelayMs = 5_000,
    shouldRetry = () => true,
    onRetry,
  } = options;

  if (attempts < 1) throw new RangeError('retry: "attempts" must be >= 1');

  let delay = initialDelayMs;
  let lastError: unknown;

  for (let attempt = 1; attempt <= attempts; attempt++) {
    try {
      return await fn(attempt);
    } catch (error) {
      lastError = error;
      const isLast = attempt === attempts;
      if (isLast || !shouldRetry(error, attempt)) break;

      const wait = Math.min(delay, maxDelayMs);
      onRetry?.(error, attempt, wait);
      await sleep(wait);
      delay *= backoffFactor;
    }
  }

  throw new RetryError(`Failed after ${attempts} attempt(s)`, lastError);
}

export class RetryError extends Error {
  constructor(
    message: string,
    public readonly lastError: unknown,
  ) {
    super(`${message}: ${lastError instanceof Error ? lastError.message : String(lastError)}`);
    this.name = 'RetryError';
  }
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}
