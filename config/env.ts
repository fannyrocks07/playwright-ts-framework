import fs from 'node:fs';
import path from 'node:path';
import dotenv from 'dotenv';

/**
 * Environment loader.
 *
 * Resolution order (first match wins for each variable):
 *   1. Variables already present in process.env (e.g. GitHub Actions secrets)
 *   2. envs/.env.<TEST_ENV>   (e.g. envs/.env.qa)
 *   3. envs/.env              (local defaults, not committed)
 *
 * Select an environment with:  TEST_ENV=qa npx playwright test
 */
const ENV_DIR = path.resolve(__dirname, '..', 'envs');
const testEnv = process.env.TEST_ENV ?? 'local';

for (const file of [`.env.${testEnv}`, '.env']) {
  const fullPath = path.join(ENV_DIR, file);
  if (fs.existsSync(fullPath)) {
    // override: false → real environment variables always win over files.
    dotenv.config({ path: fullPath, override: false, quiet: true });
  }
}

function required(name: string): string {
  const value = process.env[name];
  if (!value) {
    throw new Error(
      `Missing required env variable "${name}" (TEST_ENV=${testEnv}). ` +
        `Copy envs/.env.example to envs/.env or set it in your CI secrets.`,
    );
  }
  return value;
}

function optional(name: string, fallback: string): string {
  return process.env[name] ?? fallback;
}

function toNumber(name: string, fallback: number): number {
  const raw = process.env[name];
  if (raw === undefined || raw === '') return fallback;
  const parsed = Number(raw);
  if (Number.isNaN(parsed)) throw new Error(`Env variable "${name}" must be a number, got "${raw}"`);
  return parsed;
}

/** Single, typed source of truth for configuration. Never read process.env elsewhere. */
export const env = Object.freeze({
  name: testEnv,
  isCI: !!process.env.CI,

  ui: {
    baseUrl: required('UI_BASE_URL'),
    username: required('UI_USERNAME'),
    password: required('UI_PASSWORD'),
  },

  api: {
    baseUrl: required('API_BASE_URL'),
    username: required('API_USERNAME'),
    password: required('API_PASSWORD'),
  },

  timeouts: {
    test: toNumber('TEST_TIMEOUT_MS', 30_000),
    expect: toNumber('EXPECT_TIMEOUT_MS', 5_000),
    action: toNumber('ACTION_TIMEOUT_MS', 10_000),
    navigation: toNumber('NAVIGATION_TIMEOUT_MS', 15_000),
  },

  browser: {
    headless: optional('HEADLESS', 'true') !== 'false',
  },
});

export type Env = typeof env;
