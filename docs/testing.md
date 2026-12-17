# Testing

The web application has a dedicated Vitest + Testing Library test workspace at `packages/web-tests`. It runs against the real source files in `apps/web/src` and `packages/ui` using path aliases, with a jsdom environment and mocked Varlock environment values.

## Commands

| Command                                                  | What it runs                               |
| -------------------------------------------------------- | ------------------------------------------ |
| `npm test`                                               | Turborepo `test` task across the workspace |
| `npm run test:web`                                       | Vitest test suite in `packages/web-tests`  |
| `npm run check-types -w @comic-book-catalogue/web-tests` | TypeScript check for the test package      |
| `npm run test:watch -w @comic-book-catalogue/web-tests`  | Vitest watch mode                          |

The suite currently contains **17 test files / 72 passing tests**.

## Configuration

`packages/web-tests/vitest.config.ts`:

- sets `root` to `packages/web-tests` and includes `tests/**/*.test.{ts,tsx}`;
- enables the React plugin;
- aliases `@` to `apps/web/src` and `@comic-book-catalogue/ui` to `packages/ui/src`;
- uses `jsdom`, global test APIs, `restoreMocks`, and `clearMocks`.

`packages/web-tests/setup.ts`:

- imports `@testing-library/jest-dom/vitest`;
- mocks `varlock/env` with `NODE_ENV: "test"` and `VITE_SERVER_URL: "http://localhost:3002"`;
- runs Testing Library `cleanup()` after each test.

The test package uses `jsdom` `^31.3.0`. On older Node 24 minor versions it may print an `EBADENGINE` warning, but the suite runs. Do not pin `jsdom` to 29: npm may install it nested under `packages/web-tests/node_modules` where Vitest cannot resolve it (`Cannot find package 'jsdom'`).

## Test Layout

```text
packages/web-tests/
├── setup.ts
├── vitest.config.ts
└── tests/
    ├── components/   # 11 component suites
    ├── hooks/        # useDebouncedValue
    └── lib/          # API client, query keys/hooks, formatting, constants, server URL
```

### Component tests

Cover rendering and behavior for reusable pieces, including accessibility-oriented checks and interactions:

- `book-cover`, `brand-mark`, `confirm-dialog`, `empty-state`, `form-field`, `order-status-control`, `page-header`, `pagination`, `search-input`, `stat-card`, `status-badges`.

### Hook and library tests

- `use-debounced-value`: timing and cleanup behavior with fake timers/effects.
- `api`: query-string serialization, credentials/headers, JSON responses, `ApiError` messages, network failures.
- `queries`: query keys and hooks, cache invalidation, success/error mutation behavior using a test QueryClient.
- `format`: currency, date/time, initials, pluralization, error-message extraction.
- `constants`: condition/membership/status options and label/style maps.
- `server-url`: server URL resolution and trailing-slash handling.

## Writing Tests

- Place tests under `packages/web-tests/tests/` using `*.test.ts` or `*.test.tsx`.
- Import from `@/...` for web source or `@comic-book-catalogue/ui/...` for shared primitives; use `@testing-library/react` and `userEvent` for behavior-based assertions.
- Prefer accessible queries (`getByRole`, `getByLabelText`) and assert user-visible outcomes. Mock network/module boundaries rather than internal component state.
- For React Query tests, create a fresh `QueryClient` with retries disabled and wrap with `QueryClientProvider`; the existing setup restores mocks after each test.

## Other Checks

There is no separate backend test script configured. Backend confidence currently comes from TypeScript checks, Biome checks, Prisma generation/migrations, and manual/API smoke testing. Run the full validation set with:

```bash
npm run check-types
npm run test
npm run check
```
