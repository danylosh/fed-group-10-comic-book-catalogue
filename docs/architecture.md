# Architecture

## System Overview

```text
Browser
  │
  │ HTTPS / fetch (session cookie)
  ▼
apps/web (React SPA)
  │  TanStack Router + React Query + Better Auth client
  ▼
apps/server (Hono REST API)
  │  CORS, auth middleware, Zod validation, OpenAPI metadata
  ▼
packages/db (Prisma client with PostgreSQL driver adapter)
  ▼
PostgreSQL
```

The repository is an npm-workspaces monorepo orchestrated by Turborepo. Shared concerns live in packages instead of being duplicated between applications:

| Workspace            | Responsibility                                                                                  |
| -------------------- | ----------------------------------------------------------------------------------------------- |
| `apps/web`           | React 19 single-page application built with Vite                                                |
| `apps/server`        | Hono API on Node.js, built with tsdown and run with tsx in development                          |
| `packages/auth`      | `createAuth` factory wrapping Better Auth with the Prisma adapter                               |
| `packages/db`        | Prisma schema, migrations, generated client, and `createPrismaClient` with `@prisma/adapter-pg` |
| `packages/types`     | Shared Zod request/response validators and inferred TypeScript types                            |
| `packages/ui`        | Shared shadcn/Base UI components, Tailwind styles, and design tokens                            |
| `packages/config`    | Shared TypeScript base configuration                                                            |
| `packages/web-tests` | Vitest + Testing Library suite targeting the web app                                            |

## Runtime Topology

Local development runs three processes:

| Service         | Address                      | Notes                                               |
| --------------- | ---------------------------- | --------------------------------------------------- |
| Web (Vite)      | `http://localhost:3003`      | `apps/web/vite.config.ts` uses a strict port        |
| API (Hono/Node) | `http://localhost:3002`      | Port comes from `PORT`, default `3002`              |
| PostgreSQL      | `localhost:5435` on the host | Docker Compose maps container port `5432` to `5435` |

The web application calls the API directly at `VITE_SERVER_URL`. CORS on the server allows the origin configured in `CORS_ORIGIN` and includes credentials so Better Auth cookies work across the two origins.

In Docker Compose, the server runs on port `3000`, the web app is served by Nginx on host port `3001`, and the database is reachable inside the Compose network as `postgres:5432`. See [Configuration and Deployment](configuration.md).

## Request Lifecycle

A typical authenticated read or mutation follows this path:

1. A route page calls a domain hook from `apps/web/src/lib/queries.ts`.
2. React Query invokes a typed method in `apps/web/src/lib/api.ts`.
3. The API client sends `fetch` to `${VITE_SERVER_URL}/api/...` with `credentials: "include"` and JSON headers.
4. Hono applies logging and CORS middleware from `apps/server/src/index.ts`.
5. The route matches a module such as `/api/books`. `hono-openapi` validates query/param/body input using shared Zod schemas and then runs `authMiddleware`.
6. `authMiddleware` checks the Better Auth session from request headers, returns `401` when unauthenticated, and stores `userId` on the request context.
7. The controller delegates to the service, which applies filtering, sorting, pagination, totals, and business rules.
8. The repository executes Prisma queries and selects only the fields needed by the response.
9. Formatters shape the database records into the typed response contract.
10. The controller returns JSON with an explicit HTTP status code and a `satisfies` response-type check.
11. React Query caches the result and invalidates related query keys after successful mutations.

## Backend Architecture

The server is organized by feature module under `apps/server/src/modules/`:

```text
apps/server/src/
├── index.ts                 # App bootstrap, CORS, auth mount, health check
├── routes/
│   ├── api.routes.ts        # Mounts feature routers under /api
│   └── openapi.routes.ts    # OpenAPI metadata and document handler
├── middleware/
│   └── auth.middleware.ts   # Session check, userId context
├── services.ts              # Shared db and auth instances
├── db.ts                    # Prisma client initialized from validated env
└── modules/
    ├── book/
    ├── category/
    ├── customer/
    ├── order/
    └── statistics/
```

Each feature module separates four concerns:

- **Routes** — HTTP paths, OpenAPI descriptions, Zod validation, and auth middleware.
- **Controllers** — Extract validated input and map service results to HTTP responses.
- **Services** — Orchestrate business logic and build query filters.
- **Repositories** — Perform Prisma reads/writes and enforce data-integrity constraints.
- **Utils** — Selectors choose Prisma fields; formatters convert database records into API response shapes.

This keeps HTTP concerns out of database code, keeps Prisma details out of controllers, and lets shared validators define the contract once for both runtime validation and TypeScript inference. Details and business rules are in [Backend](backend.md).

## Frontend Architecture

The web app uses TanStack Router file-based routing. Routes live in `apps/web/src/routes/`; the generated `routeTree.gen.ts` is maintained by the router plugin during development/build.

- `__root.tsx` provides the QueryClient, theme provider, toaster, global metadata, and not-found handling.
- `index.tsx` redirects `/` to the dashboard.
- `login.tsx` renders sign-in/sign-up views and redirects authenticated users to the dashboard.
- `_auth/route.tsx` is a pathless layout route that checks the Better Auth session before loading protected pages and redirects unauthenticated users to `/login`. It also renders `AppShell`.
- Protected pages cover the dashboard, catalogue list/detail, customers list/detail, and orders list/detail.

Server state is owned by React Query; page-specific filters, pagination, and dialog visibility stay in local component state. API calls are centralized in `apps/web/src/lib/api.ts` and `queries.ts`. See [Frontend](frontend.md).

## Authentication Flow

1. `apps/web/src/lib/auth-client.ts` configures the Better Auth client with `${VITE_SERVER_URL}/api/auth`.
2. Sign-up/sign-in forms call `authClient.signUp.email` and `authClient.signIn.email`.
3. The server mounts Better Auth at `/api/auth/*` in `apps/server/src/index.ts`; `createAuth` uses the Prisma adapter, email/password auth, trusted origins, and HTTP-only session cookies.
4. Protected routes call `authClient.getSession()` in `beforeLoad`; protected API routes call `authMiddleware`, which calls `auth.api.getSession` using the incoming headers.
5. The signed-in user's ID is stored on the request context and recorded as `createdById` when an order is created.
6. Sign-out is exposed through the user menu and sidebar.

## Cross-Cutting Design Decisions

- **End-to-end types:** Zod validators in `packages/types` are consumed by the server for validation and OpenAPI schemas and imported by the web app for API client and UI types.
- **Validation at boundaries:** The server validates params, query strings, and JSON bodies before controllers run. Forms also validate locally for immediate user feedback.
- **Explicit errors:** Domain failures return a matching status code with a plain-text message, while auth and validation failures return JSON (see [API Reference](api.md#error-format)). The web client wraps failures in `ApiError`, surfaces toast messages for mutations, and shows retryable error states for failed queries.
- **Environment validation:** Varlock schemas generate typed `ENV` accessors for each workspace. Shared packages receive configuration or initialized clients rather than reading environment files directly.
- **Consistent UI:** Tailwind CSS v4 design tokens and shared shadcn/Base UI primitives live in `packages/ui`; app-specific feature components live in `apps/web/src/components/`.
- **Accessibility and responsiveness:** Shared dialogs/menus provide keyboard and screen-reader behavior; app components add labels, `aria-hidden` decorative covers, accessible status controls, semantic loading/error regions, and responsive layouts.
