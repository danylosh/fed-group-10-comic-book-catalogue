# Comic Book Catalogue Documentation

Comic Book Catalogue (`ComicVault` in the UI) is a full-stack workspace for managing a comic book shop's inventory, categories, customers, orders, and summary statistics. It is a TypeScript monorepo with a React single-page application, a Hono REST API, PostgreSQL through Prisma, and Better Auth for email/password authentication.

## Quick Start

Prerequisites: a recent Node.js release (Node 24 is used by the Docker images), npm, and a PostgreSQL database or Docker.

```bash
npm install
npm run db:generate
npm run db:push
npm run db:seed
npm run dev
```

- Web app: http://localhost:3003
- API server: http://localhost:3002
- PostgreSQL via Docker Compose: `localhost:5435`

The seed script creates the demo owner account and sample catalogue data:

- Email: `owner@comicvault.test`
- Password: `ComicVault123!`

The login page includes a one-click demo sign-in button that uses these credentials. Run the seed after the database schema has been applied.

To use the bundled PostgreSQL container instead of an external database:

```bash
npm run db:start
```

Configure environment files before running the applications. See [Configuration and Deployment](configuration.md).

## Documentation Index

| Document                                         | Contents                                                                            |
| ------------------------------------------------ | ----------------------------------------------------------------------------------- |
| [Architecture](architecture.md)                  | Monorepo layout, runtime topology, request flow, auth flow, and shared packages     |
| [Frontend](frontend.md)                          | Routing, pages, components, state, API client, forms, styling, and accessibility    |
| [Backend](backend.md)                            | Server bootstrap, middleware, layered modules, business rules, OpenAPI, and seeding |
| [API Reference](api.md)                          | REST endpoints, filters, request bodies, status codes, and error responses          |
| [Database](database.md)                          | Prisma models, relations, enums, migrations, and database workflow                  |
| [Testing](testing.md)                            | Vitest/Testing Library setup, test layout, commands, and coverage                   |
| [Configuration and Deployment](configuration.md) | Environment variables, Varlock, scripts, and Docker Compose                         |

Related root files:

- [README](../README.md) — high-level feature list and original setup instructions
- [AI_USAGE.md](../AI_USAGE.md) — description of AI usage in the project
- [assessment.md](../assessment.md) — assessment criteria mapped to repository evidence

## Project Structure

```text
comic-book-catalogue/
├── apps/
│   ├── web/                 # React SPA (Vite, TanStack Router, React Query)
│   └── server/              # Hono API (Node, tsx, hono-openapi)
├── packages/
│   ├── auth/                # Better Auth configuration factory
│   ├── config/              # Shared TypeScript configuration
│   ├── db/                  # Prisma schema, client factory, migrations
│   ├── types/               # Shared Zod validators and inferred types
│   ├── ui/                  # Shared shadcn/Base UI components and design tokens
│   └── web-tests/           # Vitest + Testing Library tests for the web app
├── docs/                    # Project documentation
├── docker-compose.yml       # Web, server, and PostgreSQL services
├── turbo.json               # Turborepo tasks
└── package.json             # Workspace scripts
```

## Common Commands

| Command                                  | Purpose                                     |
| ---------------------------------------- | ------------------------------------------- |
| `npm run dev`                            | Start web and server in watch mode          |
| `npm run dev:web` / `npm run dev:server` | Start one application                       |
| `npm run build`                          | Build all applications                      |
| `npm run check-types`                    | Run TypeScript checks across the workspace  |
| `npm run test` / `npm run test:web`      | Run the test suite / web tests directly     |
| `npm run check`                          | Run Biome linting and formatting            |
| `npm run db:generate`                    | Generate the Prisma client                  |
| `npm run db:push`                        | Push the schema to the database             |
| `npm run db:migrate`                     | Create/apply development migrations         |
| `npm run db:seed`                        | Seed the demo account and sample data       |
| `npm run db:studio`                      | Open Prisma Studio                          |
| `npm run auth:generate`                  | Regenerate the Better Auth Prisma schema    |
| `npm run env:generate`                   | Regenerate Varlock TypeScript env accessors |
| `npm run docker:up` / `docker:down`      | Start/stop the full Docker Compose stack    |

See [Configuration and Deployment](configuration.md) for every database, Docker, and environment command.
