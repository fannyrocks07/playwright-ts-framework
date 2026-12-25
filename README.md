# Playwright + TypeScript Test Automation Framework

![Tests](https://github.com/fannyrocks07/playwright-ts-framework/actions/workflows/tests.yml/badge.svg)
![Playwright](https://img.shields.io/badge/Playwright-1.66-2EAD33?logo=playwright)
![TypeScript](https://img.shields.io/badge/TypeScript-strict-3178C6?logo=typescript)
![License](https://img.shields.io/badge/license-MIT-blue)

A generic, configuration-driven test automation framework for **UI and API** testing, built with
[Playwright Test](https://playwright.dev) and TypeScript.

It targets two public demo systems:

| Layer | System under test                                                         |
| ----- | ------------------------------------------------------------------------- |
| UI    | [SauceDemo](https://www.saucedemo.com) — e-commerce web app               |
| API   | [Restful-Booker](https://restful-booker.herokuapp.com) — booking REST API |

The goal is a framework that a new project can adopt by **changing configuration, not code**.

---

## Features

- **Page Object Model** with a shared `BasePage` and readonly, `data-test`-based locators
- **Custom Playwright fixtures** that inject Page Objects and API clients into tests
- **Environment configuration** through `.env` files, validated and typed in a single module
- **UI + API** test suites in one runner, as separate Playwright projects
- **Flakiness handling**: auto-waiting and web-first assertions, CI-only retries, traces on failure,
  and a typed `retry()` helper with exponential backoff for unstable infrastructure
- **Reports**: Playwright HTML report and Allure report
- **CI** with GitHub Actions on every push and pull request
- **Tags** (`@smoke`, `@login`, `@api`) to run subsets

## Architecture

```mermaid
flowchart LR
    subgraph Tests
        UI[tests/ui/*.spec.ts]
        API[tests/api/*.spec.ts]
    end
    subgraph Framework [src/]
        FX[fixtures]
        PO[pages: Page Objects]
        AC[api: API clients]
        UT[utils: retry]
        DT[data: test data]
    end
    CFG[config/env.ts] --> FX
    ENV[(envs/.env.*)] --> CFG
    UI --> FX
    API --> FX
    FX --> PO
    FX --> AC
    PO --> APP[[SauceDemo]]
    AC --> SVC[[Restful-Booker]]
```

**Layers and their responsibilities**

| Layer           | Responsibility                                                          | Knows about         |
| --------------- | ----------------------------------------------------------------------- | ------------------- |
| `tests/`        | Scenarios and business assertions. Readable as specifications.          | fixtures, data      |
| `src/fixtures/` | Builds and injects Page Objects / clients; setup like "logged-in user". | pages, api, config  |
| `src/pages/`    | One class per page: locators + user intentions (`login()`, `logout()`). | Playwright `Page`   |
| `src/api/`      | One client per resource: endpoints + typed responses.                   | `APIRequestContext` |
| `src/utils/`    | Framework helpers with no knowledge of the app (e.g. `retry`).          | nothing             |
| `config/env.ts` | The only place that reads `process.env`. Fails fast on missing values.  | `.env` files        |

## Project structure

```
.
├── .github/workflows/tests.yml   # CI pipeline
├── config/
│   └── env.ts                    # typed, validated environment config
├── envs/
│   └── .env.example              # template; real .env files are git-ignored
├── src/
│   ├── api/                      # API clients (BaseApiClient, AuthClient)
│   ├── data/                     # test data
│   ├── fixtures/                 # custom test fixtures (import test/expect from here)
│   ├── pages/                    # Page Objects (BasePage, LoginPage, InventoryPage)
│   └── utils/                    # generic helpers (retry with backoff)
├── tests/
│   ├── api/                      # API specs
│   ├── ui/                       # UI specs
│   └── unit/                     # self-tests for framework utilities
├── playwright.config.ts
└── tsconfig.json                 # strict mode + path aliases (@pages, @fixtures, ...)
```

## Getting started

**Requirements:** Node.js 20+.

```bash
git clone https://github.com/fannyrocks07/playwright-ts-framework.git
cd playwright-ts-framework
npm ci
npx playwright install --with-deps chromium
cp envs/.env.example envs/.env
npm test
```

### Useful commands

| Command                                          | What it does                                     |
| ------------------------------------------------ | ------------------------------------------------ |
| `npm test`                                       | Run every project (unit, UI, API)                |
| `npm run test:ui`                                | UI tests only (Chromium)                         |
| `npm run test:api`                               | API tests only                                   |
| `npm run test:unit`                              | Framework self-tests (no browser)                |
| `npm run test:smoke`                             | Only tests tagged `@smoke`                       |
| `npm run test:headed`                            | UI tests with a visible browser                  |
| `npm run test:debug`                             | Step through tests with the Playwright Inspector |
| `npm run report`                                 | Open the last Playwright HTML report             |
| `npm run allure:generate && npm run allure:open` | Build and open the Allure report                 |
| `npm run typecheck`                              | TypeScript strict type check                     |

## Configuration

All configuration lives in `envs/.env.<name>` and is selected with `TEST_ENV`:

```bash
TEST_ENV=qa npm test     # loads envs/.env.qa, then envs/.env as fallback
```

Variables already defined in the shell (for example, CI secrets) always take precedence over files.
`config/env.ts` validates required variables at startup, so a missing value fails immediately with a
clear message instead of producing confusing test failures.

See [`envs/.env.example`](envs/.env.example) for the full list.

## Writing tests

Always import `test` and `expect` from the fixtures module:

```ts
import { test, expect } from '@fixtures';

test('standard user can log in', { tag: '@smoke' }, async ({ loginPage, inventoryPage }) => {
  await loginPage.goto();
  await loginPage.login('standard_user', 'secret_sauce');
  await inventoryPage.expectLoaded();
});
```

Need an authenticated starting point? Ask for the `loggedInInventoryPage` fixture.

### Adding a Page Object

1. Create `src/pages/MyPage.ts` extending `BasePage`; define `path` and `expectLoaded()`.
2. Register it in `src/fixtures/index.ts`.
3. Use it in a test by name: `async ({ myPage }) => { ... }`.

## Dealing with flaky tests

Flakiness is treated as a defect to fix, not to hide. The framework's approach, in order:

1. **No hard waits.** `waitForTimeout` is never used. Playwright auto-waits for actionability, and
   web-first assertions (`await expect(locator).toBeVisible()`) retry until their timeout.
2. **Stable locators.** `data-test` attributes and accessible roles, never CSS chains or XPath.
3. **Polling the right way.** For values that settle over time, use `expect.poll()` or
   `expect(async () => { ... }).toPass()`.
4. **`retry()` for infrastructure only** (`src/utils/retry.ts`): exponential backoff, a `shouldRetry`
   predicate to fail fast on 4xx errors, and a `RetryError` that keeps the last cause.
5. **Test retries only in CI** (`retries: 2`), with traces, screenshots and videos kept on failure, so
   a test that passed on retry is still reported as _flaky_.

## Reports

- **Playwright HTML** → `reports/html` (`npm run report`)
- **Allure** → raw results in `allure-results`, report in `reports/allure`

In CI both reports are uploaded as build artifacts, plus traces for failed tests
(open them at [trace.playwright.dev](https://trace.playwright.dev)).

## Roadmap

- [x] POM + fixtures, env config, UI/API login tests, retry helper, HTML/Allure reports, CI
- [ ] Authenticated `storageState` setup project to skip UI login
- [ ] Cart and checkout flows (SauceDemo)
- [x] Booking CRUD with schema validation (Restful-Booker)
- [ ] ESLint with `eslint-plugin-playwright`
- [ ] Publish the Allure report to GitHub Pages
- [ ] Cross-browser matrix (Firefox, WebKit)
- [ ] Load tests with k6

## License

[MIT](LICENSE)
