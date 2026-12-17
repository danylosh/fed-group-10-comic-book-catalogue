# Configuration and Deployment

## Environment Variables

Each workspace owns a Varlock `.env.schema`. Generated TypeScript accessors (`env.ts`) are produced by Varlock during `npm install` (`postinstall`) and can be refreshed after schema edits with `npm run env:generate`.

| Variable             | Owner/schema                              | Local default                                                        | Purpose                                                                    |
| -------------------- | ----------------------------------------- | -------------------------------------------------------------------- | -------------------------------------------------------------------------- |
| `NODE_ENV`           | `apps/web`, `apps/server`                 | `development`                                                        | Runtime mode (`development`, `production`, `test`)                         |
| `VITE_SERVER_URL`    | `apps/web`                                | `http://localhost:3002`                                              | Public API origin used by the browser; baked into the production web build |
| `BETTER_AUTH_SECRET` | `apps/server`                             | required, min 32 chars                                               | Better Auth signing secret; set a strong value in `.env`                   |
| `BETTER_AUTH_URL`    | `apps/server`                             | `http://localhost:3002`                                              | Public base URL of the auth/API server                                     |
| `CORS_ORIGIN`        | `apps/server`                             | `http://localhost:3003`                                              | Web origin allowed to make credentialed requests                           |
| `DATABASE_URL`       | `apps/server` (imported by `packages/db`) | `postgresql://postgres:password@localhost:5435/comic-book-catalogue` | PostgreSQL connection string                                               |

Local setup:

1. Create `apps/server/.env` with `NODE_ENV`, `BETTER_AUTH_SECRET`, `BETTER_AUTH_URL`, `CORS_ORIGIN`, and `DATABASE_URL`.
2. Create `apps/web/.env` with `NODE_ENV` and `VITE_SERVER_URL`.
3. Run `npm run env:generate` if you change a schema or need to regenerate `env.ts`.

Commit `.env.schema` files and keep real `.env` files/secrets out of version control. Varlock is loaded by the server bootstrap, Vite plugin, and Prisma config; run standalone tools from the owning app directory so its schema is loaded. `env:generate` only generates TypeScript files and does not load values into a separate shell process.

## Root Scripts

| Script                                                               | Description                                                       |
| -------------------------------------------------------------------- | ----------------------------------------------------------------- |
| `npm run dev`                                                        | Start all dev servers with Turborepo                              |
| `npm run dev:web` / `npm run dev:server`                             | Start a single dev server                                         |
| `npm run build`                                                      | Build all workspaces                                              |
| `npm run check-types`                                                | Typecheck all workspaces                                          |
| `npm run test` / `npm run test:web`                                  | Run tests                                                         |
| `npm run check`                                                      | Run Biome formatting/lint fixes (`biome check --write .`)         |
| `npm run db:generate`                                                | Generate Prisma client                                            |
| `npm run db:push`                                                    | Push Prisma schema to the configured database                     |
| `npm run db:migrate`                                                 | Create/apply development Prisma migrations                        |
| `npm run db:seed`                                                    | Run `apps/server/src/seed.ts` with tsx                            |
| `npm run db:studio`                                                  | Open Prisma Studio                                                |
| `npm run db:start` / `db:stop` / `db:watch` / `db:down`              | Manage the postgres Docker Compose service only                   |
| `npm run env:generate`                                               | Regenerate Varlock env types for web, server, and db              |
| `npm run auth:generate`                                              | Regenerate Better Auth Prisma schema file via the Better Auth CLI |
| `npm run docker:build` / `docker:up` / `docker:logs` / `docker:down` | Build/start/log/stop the full Docker Compose stack                |

Application scripts:

- `apps/web`: Vite dev server, production build, preview/typecheck scripts, Varlock env generation.
- `apps/server`: `tsx watch src/index.ts` in dev, `tsdown` build to `dist/index.mjs`, Node start script, seed and auth generation.
- `packages/db`: Prisma generate/push/migrate/studio scripts; production migrations with `db:migrate:deploy` (`prisma migrate deploy`).

## Docker Compose

`docker-compose.yml` defines three services under the project name `comic-book-catalogue`:

### web

- Built from `apps/web/Dockerfile`: Node 24 builder runs `npm install` and `npm run build` with BuildKit secrets (`apps/web/.env`, `apps/server/.env`), then Nginx serves `apps/web/dist`.
- Published on host port `3001` -> container port `80`.
- Build arg `VITE_SERVER_URL` is set to `http://localhost:3000` because the browser calls the published server port.
- Waits for the server health check; Nginx config lives in `apps/web/nginx.conf`.

### server

- Built from `apps/server/Dockerfile`: Node 24 builder installs and builds with tsdown, then runs `node dist/index.mjs`.
- Published on host port `3000` -> container port `3000`.
- Environment overrides:
  - `PORT=3000`
  - `CORS_ORIGIN=http://localhost:3001`
  - `DATABASE_URL=postgresql://postgres:${POSTGRES_PASSWORD:-password}@postgres:5432/comic-book-catalogue`
- Depends on PostgreSQL being healthy; health check requests `/` on port 3000.

### postgres

- Image `postgres:18`, container `comic-book-catalogue-postgres`.
- Database `comic-book-catalogue`, user `postgres`, password `${POSTGRES_PASSWORD:-password}`.
- Host port `5435` -> container port `5432`; persistent volume `comic-book-catalogue_postgres_data`.

Start the full stack:

```bash
npm run docker:up
```

Then open http://localhost:3001. Apply migrations and seed against the container database if needed. Supply a production-safe `BETTER_AUTH_SECRET`, `BETTER_AUTH_URL`, and `POSTGRES_PASSWORD` for non-local deployments.

## Build/Deployment Notes

- Run `npm run db:generate` before building (including CI/deploy builds) and before typechecking a fresh checkout.
- The web build embeds `VITE_SERVER_URL`; rebuild the web image when the public API URL changes.
- After changing Better Auth configuration or plugins, run `npm run auth:generate` and apply the resulting schema change through the Prisma workflow.
- The server package includes a `compile` script using Bun for a standalone executable; the default Docker image uses the Node build (`npm run build` + `node dist/index.mjs`).
