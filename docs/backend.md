# Backend

The API lives in `apps/server` and is built with Hono on Node.js. It exposes REST resources under `/api`, serves Better Auth at `/api/auth/*`, publishes OpenAPI metadata, and persists data through the shared Prisma package.

## Bootstrap

`apps/server/src/index.ts`:

1. Creates the Hono app and registers the request logger.
2. Enables CORS for `ENV.CORS_ORIGIN` with credentials and methods `GET, POST, PATCH, DELETE, OPTIONS`.
3. Mounts Better Auth at `/api/auth/*` for `GET` and `POST`.
4. Serves the generated OpenAPI document from `/api/openapi`.
5. Mounts the feature routers from `routes/api.routes.ts` at `/api`.
6. Registers `GET /health`, which runs `SELECT 1` against PostgreSQL and returns `{ "status": "ok" }`.
7. Registers `GET /`, returning plain text `OK`.
8. Starts `@hono/node-server` on `PORT` (default `3002`).

Development uses `tsx watch src/index.ts`. Production builds with tsdown and runs `node dist/index.mjs`.

Shared instances are created in `services.ts`: `db` comes from `createPrismaClient(ENV)` in `db.ts`, and `auth` comes from `createAuth(ENV, db)` in `@comic-book-catalogue/auth`.

## Feature Modules

Each module under `apps/server/src/modules/` follows the same layers:

```text
<module>.routes.ts      paths, OpenAPI descriptions, validators, auth middleware
<module>.controller.ts  HTTP handlers with response-status and type assertions
<module>.service.ts     filtering, sorting, orchestration, domain rules
<module>.repository.ts  Prisma queries and integrity constraints
utils/                  Prisma selectors and response formatters
```

Registration in `routes/api.routes.ts`:

| Prefix            | Module       |
| ----------------- | ------------ |
| `/api/books`      | `book`       |
| `/api/categories` | `category`   |
| `/api/customers`  | `customer`   |
| `/api/orders`     | `order`      |
| `/api/statistics` | `statistics` |

### Validation and Types

Routes use `validator("query" | "param" | "json", ...)` from `hono-openapi` with Zod schemas from `packages/types`. The same package exports inferred request/response types used by controllers, services, and the frontend client. Routes also declare OpenAPI metadata with `describeRoute` and `resolver`.

### Authentication

`middleware/auth.middleware.ts` calls `auth.api.getSession({ headers })`:

- No session: returns `401` with `{ "message": "Unauthorized" }`.
- Valid session: sets `userId` in context for downstream handlers.

All feature endpoints (books, categories, customers, orders, statistics) require authentication. Better Auth endpoints under `/api/auth/*`, `/health`, `/`, and `/api/openapi` do not use `authMiddleware`.

## Module Rules

### Books

- Fields: title, author, publisher, publication year, condition, price, stock, category.
- Supports search (title/author/publisher), category, condition, min/max price, sorting by title/publication year/price/created date, and pagination.
- Delete returns `409` (`This book is in an order`) when order items reference the book; the database relation also uses `onDelete: Restrict`.
- Formatting converts Prisma `Decimal` values (price, totals) into API-friendly numbers.

### Categories

- Create/update take a non-empty name; names are unique in the database.
- Listing supports optional text search.
- Delete returns `409` (`This category still has books`) when books use the category; the database relation uses `onDelete: Restrict`.

### Customers

- Fields: first name, last name, email, phone number, membership level (`NONE`, `BASIC`, `PREMIUM`).
- Listing supports search over customer fields, membership filter, sorting by name/email/created date, and pagination.
- Delete returns `409` (`This customer has orders`) when orders reference the customer; the database relation uses `onDelete: Restrict`.

### Orders

- List supports search (customer first/last name, book title, numeric order number), customer, status, date range, sorting by order number/date/total, and pagination.
- Create requires a customer and at least one item. Duplicate `bookId` entries are merged and quantities summed.
- Book prices are loaded to calculate the total and stored as `unitPrice` snapshots on each `OrderItem`.
- Creation and stock handling run in one transaction:
  - stock is decremented for each book; if any book lacks sufficient stock the request fails with `409` (`Not enough stock`) and the transaction rolls back;
  - the order records the authenticated `createdById` (nullable if absent).
- Status updates (`NEW`, `PROCESSING`, `COMPLETED`, `CANCELLED`) run in a transaction with optimistic concurrency: if another request changed the status first, the update returns `409` (`Order changed, try again`).
- Moving an order to `CANCELLED` restores stock; moving away from `CANCELLED` takes stock again (and can fail with `409 Not enough stock`).
- Reading a missing order, or ordering a missing book, returns `404` (`Order not found`, `Book not found: <id>`). A status update for a missing order currently returns `500`.

### Statistics

- Summary endpoint returns `totalBooks`, `totalCustomers`, `totalOrders`, and `inventoryValue`.
- `inventoryValue` is calculated as the sum of `price * stock` across all books.

## Errors and Status Codes

- Controllers return explicit status codes (`200`, `201`) and use `satisfies` against shared response types.
- Expected domain failures throw `HTTPException` from `hono/http-exception`. The app has no custom `onError` handler, so these are returned as plain text. The auth middleware returns JSON `{ "message": "Unauthorized" }`.
- Database errors that are not checked first (duplicate unique values, unknown ids on writes) return `500`.
- Common failures: `400` validation errors, `401 Unauthorized`, `404` not found, `409` referential or concurrency/stock conflicts.

## OpenAPI

`routes/openapi.routes.ts` uses `openAPIRouteHandler(apiRoutes, ...)` to generate a document titled **Comic Book Catalogue API** with tags for Book, Category, Customer, Order, and Statistics. The document is served at `GET /api/openapi` with server URL `/api`.

## Seeding

`apps/server/src/seed.ts` (`npm run db:seed`) creates:

- the demo owner (`owner@comicvault.test` / `ComicVault123!`, name `Morgan Reed`);
- sample categories (for example Superheroes, Science Fiction, Horror & Mystery, Manga, Crime & Noir, Fantasy, Indie & Underground, Classics);
- sample comics and customers/orders used by the dashboard and listings.

Seed requires the schema to exist. If Prisma reports `P2021` (for example `public.user` does not exist), apply the schema with `npm run db:push` or `npm run db:migrate` before seeding.
