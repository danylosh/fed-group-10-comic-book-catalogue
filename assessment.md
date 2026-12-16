# Assessment Criteria Evidence

Repository: https://github.com/danylosh/fed-group-10-comic-book-catalogue

> - **AI usage document:** Covered by [AI_USAGE.md](AI_USAGE.md).

## Absolute Requirements

- **Frontend implements an accepted subject:** Comic book store operations workspace (catalogue, customers, orders, statistics).
  - [README feature overview](README.md#features)
  - [Frontend application](apps/web/)
  - [Dashboard route](apps/web/src/routes/_auth/dashboard.tsx)
- **Application consists of multiple (>= 8) React components:** 26 app component files plus shared UI primitives.
  - [App components directory](apps/web/src/components/)
  - [App shell](apps/web/src/components/app-shell.tsx), [app sidebar](apps/web/src/components/app-sidebar.tsx), [dashboard stat card](apps/web/src/components/stat-card.tsx), [book form dialog](apps/web/src/components/book-form-dialog.tsx), [order form dialog](apps/web/src/components/order-form-dialog.tsx), [customer form dialog](apps/web/src/components/customer-form-dialog.tsx), [category manager dialog](apps/web/src/components/category-manager-dialog.tsx), [pagination](apps/web/src/components/pagination.tsx), [status badges](apps/web/src/components/status-badges.tsx), [loading states](apps/web/src/components/loading-states.tsx)
  - [Shared UI package](packages/ui/src/components/)
- **Git is used throughout development:** Git repository with commit history.
  - [Repository](https://github.com/danylosh/fed-group-10-comic-book-catalogue)
  - [Commit history](https://github.com/danylosh/fed-group-10-comic-book-catalogue/commits/main)
- **Repository contains AI-usage description:** [AI_USAGE.md](AI_USAGE.md).
- **Teamwork presentation is given:** Delivered as a separate presentation (not stored in this repository).
- **Commits distributed over time:** Verify contribution history before submission.
  - [Commit history](https://github.com/danylosh/fed-group-10-comic-book-catalogue/commits/main)

## Rewarded Requirements

### Functionality (5 points)

- **Fulfils initially listed requirements:** Catalogue, customers, orders, categories, statistics, authentication, CRUD.
  - [README](README.md)
  - [Routes](apps/web/src/routes/_auth/)
  - [API route registration](apps/server/src/routes/api.routes.ts)
  - [API client](apps/web/src/lib/api.ts)
- **Functions without logical or syntax errors:** Type checks, linting, and automated tests.
  - [TypeScript config](apps/web/tsconfig.json)
  - [Test suite](packages/web-tests/tests/)
  - Little word about tests, they include checking for component's accessibility and correct functionalities on par with right form validation.
  - [Root scripts](package.json)

### User Experience (7 points)

- **Looks good, responsive, easy to use:** Consistent design system, responsive layouts, dark/light themes, shared UI primitives.
  - [Global styles and design tokens](packages/ui/src/styles/globals.css)
  - [App shell responsive layout](apps/web/src/components/app-shell.tsx)
  - [Dashboard](apps/web/src/routes/_auth/dashboard.tsx)
  - [Login page responsive layout](apps/web/src/routes/login.tsx)
  - [Shared UI components](packages/ui/src/components/)
- **Accessibility is considered:**
  - [Status control with `aria-pressed`](apps/web/src/components/order-status-control.tsx)
  - [Search input clear button label](apps/web/src/components/search-input.tsx)
  - [Decorative cover marked `aria-hidden`](apps/web/src/components/book-cover.tsx)
  - [Dialog and menu primitives](packages/ui/src/components/dialog.tsx), [dropdown menu](packages/ui/src/components/dropdown-menu.tsx)
  - [Form labels](apps/web/src/components/form-field.tsx)
  - [Loading/status labels and semantic regions](apps/web/src/components/page-header.tsx), [sign-in form](apps/web/src/components/sign-in-form.tsx)
- **Loading indicator:** Skeletons, pending route component, spinners on actions.
  - [Table and card skeletons](apps/web/src/components/loading-states.tsx)
  - [Route loader](apps/web/src/components/loader.tsx)
  - [Pending component configuration](apps/web/src/main.tsx)
  - [Loading states used in dashboard](apps/web/src/routes/_auth/dashboard.tsx), [catalogue](apps/web/src/routes/_auth/catalogue/index.tsx), [orders](apps/web/src/routes/_auth/orders/index.tsx)
  - [Button spinner states](apps/web/src/components/book-form-dialog.tsx), [login demo spinner](apps/web/src/routes/login.tsx)
- **Form validation supports the user:** Client-side validation with inline field errors; the API validates requests again with shared Zod schemas.
  - [Book form validation](apps/web/src/components/book-form-dialog.tsx)
  - [Customer form validation](apps/web/src/components/customer-form-dialog.tsx)
  - [Sign-in validation](apps/web/src/components/sign-in-form.tsx)
  - [Sign-up validation](apps/web/src/components/sign-up-form.tsx)
  - [Reusable field/error display](apps/web/src/components/form-field.tsx)
  - [Shared request validators](packages/types/src/book/request/book.validator.ts), [customer validators](packages/types/src/customer/request/customer.validator.ts), [order validators](packages/types/src/order/request/order.validator.ts)

### React Architecture (2 points)

- **Project structure and component division reflect good architecture:** Monorepo separation for web, server, shared types, UI, auth, and database; feature routes and reusable components.
  - [Project structure](README.md#project-structure)
  - [Web app structure](apps/web/src/)
  - [Feature components](apps/web/src/components/)
  - [Routes](apps/web/src/routes/)
  - [Shared libs/hooks](apps/web/src/lib/), [hooks](apps/web/src/hooks/)
  - [Shared UI package](packages/ui/src/)
  - [Shared types package](packages/types/src/)
  - [Server layered architecture](apps/server/src/modules/)
  - [Architecture docs](docs/architecture.md)

### Technical Quality (7 points)

- **TypeScript used appropriately, avoiding unnecessary `any`:**
  - [TypeScript configuration](apps/web/tsconfig.json)
  - [Shared inferred request/response types](packages/types/src/)
  - [Zod validators](packages/types/src/book/request/book.validator.ts)
  - [Typed API client](apps/web/src/lib/api.ts)
  - [Typed query hooks](apps/web/src/lib/queries.ts)
  - [Server controllers with `satisfies` checks](apps/server/src/modules/book/book.controller.ts)
  - [Prisma schema](packages/db/prisma/schema/book.prisma)
- **React state and side-effects follow recommended practices:**
  - [Custom debounce hook with effect cleanup](apps/web/src/hooks/use-debounced-value.ts)
  - [Form dialog state reset effects](apps/web/src/components/book-form-dialog.tsx), [customer dialog](apps/web/src/components/customer-form-dialog.tsx)
  - [Query client created with state initializer](apps/web/src/routes/__root.tsx)
  - [Memoized derived order totals](apps/web/src/components/order-form-dialog.tsx)
  - [Local component state in catalogue page](apps/web/src/routes/_auth/catalogue/index.tsx)
- **Application navigation and routing:**
  - [Router entry](apps/web/src/main.tsx)
  - [Root route and not-found page](apps/web/src/routes/__root.tsx)
  - [Index redirect](apps/web/src/routes/index.tsx)
  - [Auth route guard](apps/web/src/routes/_auth/route.tsx)
  - [Login route guard](apps/web/src/routes/login.tsx)
  - [File-based route pages](apps/web/src/routes/_auth/)
- **State managed at component and application level:**
  - Component-level: [catalogue filters/page state](apps/web/src/routes/_auth/catalogue/index.tsx), [orders filters/page state](apps/web/src/routes/_auth/orders/index.tsx), [login form toggle](apps/web/src/routes/login.tsx)
  - Application-level: [React Query provider](apps/web/src/routes/__root.tsx), [shared query keys and hooks](apps/web/src/lib/queries.ts), [authenticated session route context](apps/web/src/routes/_auth/route.tsx), [theme provider](apps/web/src/components/theme-provider.tsx)
- **Custom hooks:**
  - [useDebouncedValue](apps/web/src/hooks/use-debounced-value.ts)
  - [Domain query/mutation hooks](apps/web/src/lib/queries.ts)
- **Error handling without hiding critical errors:**
  - [ApiError and network/request error handling](apps/web/src/lib/api.ts)
  - [Error message extraction](apps/web/src/lib/format.ts)
  - [Error state with retry UI](apps/web/src/components/empty-state.tsx)
  - [Error handling in catalogue page](apps/web/src/routes/_auth/catalogue/index.tsx)
  - [Error handling in orders page](apps/web/src/routes/_auth/orders/index.tsx)
  - [Toast notifications for mutations](apps/web/src/components/book-form-dialog.tsx)
  - [Server auth middleware returning 401](apps/server/src/middleware/auth.middleware.ts)
- **Consistent/maintainable styling:**
  - [Tailwind CSS and design tokens](packages/ui/src/styles/globals.css)
  - [Shared UI primitives](packages/ui/src/components/)
  - [Style constants for statuses/conditions](apps/web/src/lib/constants.ts)
  - [Biome formatter/linter config](biome.json)

### Development Process (5 points)

- **Unit tests carefully designed and implemented:** Vitest + Testing Library suite covering components, hooks, API client, formatting, constants, query keys/hooks.
  - [Test package](packages/web-tests/)
  - [Vitest config](packages/web-tests/vitest.config.ts)
  - [Test setup](packages/web-tests/setup.ts)
  - [Component tests](packages/web-tests/tests/components/)
  - [Hook tests](packages/web-tests/tests/hooks/use-debounced-value.test.tsx)
  - [Lib/API/query tests](packages/web-tests/tests/lib/)
  - [Test scripts](package.json), [test package manifest](packages/web-tests/package.json)
- **Suitable development tools:** Turborepo, TypeScript, Biome, Vite, Docker, Prisma, Varlock, Vitest.
  - [Root package manifest](package.json)
  - [Turborepo config](turbo.json)
  - [Biome config](biome.json)
  - [Vite config](apps/web/vite.config.ts)
  - [Docker Compose](docker-compose.yml)
  - [Database package](packages/db/package.json)
  - [Server package](apps/server/package.json)
  - [Environment schemas](apps/web/.env.schema), [server env schema](apps/server/.env.schema), [db env schema](packages/db/.env.schema)
- **Necessary documentation without over-documenting source code:**
  - [README](README.md)
  - [Documentation index](docs/README.md)
  - [Architecture overview](docs/architecture.md)
  - [Frontend guide](docs/frontend.md)
  - [Backend guide](docs/backend.md)
  - [API reference](docs/api.md)
  - [Database guide](docs/database.md)
  - [Testing guide](docs/testing.md)
  - [Configuration and deployment](docs/configuration.md)

### Advanced Features and Independent Learning (8 points)

- **Server-side components / backend server:** Hono server with modular routes, controllers, services, repositories, and OpenAPI docs. 
  - [Server entry](apps/server/src/index.ts)
  - [API routes](apps/server/src/routes/api.routes.ts)
  - [OpenAPI route](apps/server/src/routes/openapi.routes.ts)
  - [Book module](apps/server/src/modules/book/book.routes.ts)
  - [Layered backend architecture](docs/backend.md)
- **CRUD in backend system, fetched by frontend:**
  - Backend modules: [books](apps/server/src/modules/book/), [categories](apps/server/src/modules/category/), [customers](apps/server/src/modules/customer/), [orders](apps/server/src/modules/order/), [statistics](apps/server/src/modules/statistics/)
  - [Prisma schema](packages/db/prisma/schema/schema.prisma), [initial migration](packages/db/prisma/migrations/20261109105623_init/migration.sql)
  - [Frontend API client](apps/web/src/lib/api.ts)
  - [React Query hooks and cache invalidation](apps/web/src/lib/queries.ts)
  - [Seed data](apps/server/src/seed.ts)
- **Frontend supports user authentication:**
  - [Better Auth setup](packages/auth/src/index.ts)
  - [Auth server routes and handler](apps/server/src/index.ts)
  - [Auth middleware](apps/server/src/middleware/auth.middleware.ts)
  - [Frontend auth client](apps/web/src/lib/auth-client.ts)
  - [Login/sign-up page](apps/web/src/routes/login.tsx)
  - [Sign-in form](apps/web/src/components/sign-in-form.tsx), [sign-up form](apps/web/src/components/sign-up-form.tsx)
  - [Protected route guard](apps/web/src/routes/_auth/route.tsx)
  - [User menu and sign-out](apps/web/src/components/user-menu.tsx), [sidebar session display](apps/web/src/components/app-sidebar.tsx)
- **Additional React/TypeScript libraries beyond course basics:**
  - Better Auth: [auth package](packages/auth/src/index.ts)
  - Hono + OpenAPI: [server entry](apps/server/src/index.ts), [book routes with OpenAPI metadata](apps/server/src/modules/book/book.routes.ts)
  - Prisma 7 + PostgreSQL driver adapter: [database client](packages/db/src/index.ts)
  - Varlock environment management: [app env schema](apps/web/.env.schema), [server env schema](apps/server/.env.schema)
  - Shared monorepo packages with Turborepo: [workspace manifest](package.json), [turbo config](turbo.json)
  - Vitest + Testing Library: [test package](packages/web-tests/)
  - Tailwind CSS v4 + shadcn/Base UI primitives: [UI package](packages/ui/)
