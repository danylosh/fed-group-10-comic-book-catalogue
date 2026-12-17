# Database

The project uses PostgreSQL with Prisma 7. The database workspace is `packages/db`, which contains the schema, migrations, generated client, and a client factory using the PostgreSQL driver adapter.

## Configuration

- `packages/db/prisma.config.ts` points Prisma to `prisma/schema` and `prisma/migrations`, loads `DATABASE_URL` through Varlock, and configures the datasource URL.
- `packages/db/src/config.ts` defines the expected database configuration shape; `createPrismaClient` in `packages/db/src/index.ts` creates the Prisma client with `@prisma/adapter-pg`.
- The application creates its single shared client in `apps/server/src/db.ts` using validated server environment values.
- The generated client is written to `packages/db/prisma/generated` using the ESM `prisma-client` generator; run `npm run db:generate` after schema changes and before typechecking/building in a fresh checkout or CI.

Local default connection string (matching the Docker Compose PostgreSQL mapping):

```text
postgresql://postgres:password@localhost:5435/comic-book-catalogue
```

## Models and Enums

Schema files are split by concern under `packages/db/prisma/schema/`.

### Catalogue

`Category`

| Field                    | Type          | Notes       |
| ------------------------ | ------------- | ----------- |
| `id`                     | String (UUID) | Primary key |
| `name`                   | String        | Unique      |
| `books`                  | Book[]        | Relation    |
| `createdAt`, `updatedAt` | DateTime      | Timestamps  |

`Book`

| Field                          | Type           | Notes                                         |
| ------------------------------ | -------------- | --------------------------------------------- |
| `id`                           | String (UUID)  | Primary key                                   |
| `title`, `author`, `publisher` | String         | Required                                      |
| `publicationYear`              | Int            | Validated by API (1900 to next year)          |
| `condition`                    | BookCondition  | Defaults to `GOOD`                            |
| `price`                        | Decimal(10, 2) | Required                                      |
| `stock`                        | Int            | Defaults to `0`                               |
| `categoryId`                   | String         | Relation to `Category` (`onDelete: Restrict`) |
| `orderItems`                   | OrderItem[]    | Relation                                      |
| `createdAt`, `updatedAt`       | DateTime       | Timestamps                                    |

Indexes: `categoryId`, `title`.

`BookCondition`: `MINT`, `NEAR_MINT`, `VERY_FINE`, `FINE`, `VERY_GOOD`, `GOOD`, `FAIR`, `POOR`.

### Customers

`Customer` (mapped to table `customers`)

| Field                                  | Type             | Notes              |
| -------------------------------------- | ---------------- | ------------------ |
| `id`                                   | String (UUID)    | Primary key        |
| `firstName`, `lastName`, `phoneNumber` | String           | Required           |
| `email`                                | String           | Unique             |
| `membership`                           | MembershipStatus | Defaults to `NONE` |
| `orders`                               | Order[]          | Relation           |
| `createdAt`, `updatedAt`               | DateTime         | Timestamps         |

Index: `(lastName, firstName)`.

`MembershipStatus`: `NONE`, `BASIC`, `PREMIUM`.

### Orders

`Order`

| Field                    | Type           | Notes                                             |
| ------------------------ | -------------- | ------------------------------------------------- |
| `id`                     | String (UUID)  | Primary key                                       |
| `orderNumber`            | Int            | Unique, autoincrement, default                    |
| `customerId`             | String         | Relation to `Customer` (`onDelete: Restrict`)     |
| `status`                 | OrderStatus    | Defaults to `NEW`                                 |
| `totalPrice`             | Decimal(10, 2) | Default `0`; computed on creation                 |
| `createdById`            | String?        | Optional relation to `User` (`onDelete: SetNull`) |
| `items`                  | OrderItem[]    | Line items                                        |
| `orderDate`              | DateTime       | Default `now()`                                   |
| `createdAt`, `updatedAt` | DateTime       | Timestamps                                        |

Indexes: `customerId`, `status`, `orderDate`.

`OrderItem`

| Field       | Type           | Notes                                     |
| ----------- | -------------- | ----------------------------------------- |
| `id`        | String (UUID)  | Primary key                               |
| `orderId`   | String         | Relation to `Order` (`onDelete: Cascade`) |
| `bookId`    | String         | Relation to `Book` (`onDelete: Restrict`) |
| `quantity`  | Int            | Default `1`                               |
| `unitPrice` | Decimal(10, 2) | Price snapshot at order creation          |

Constraints: unique `(orderId, bookId)`; index on `bookId`.

`OrderStatus`: `NEW`, `PROCESSING`, `COMPLETED`, `CANCELLED`.

### Auth

Better Auth tables are defined in `packages/db/prisma/schema/auth.prisma` (generated by `npm run auth:generate` when auth configuration changes):

- `User` (table `user`) — profile, unique email, sessions, accounts, and `ordersCreated` relation.
- `Session` (table `session`) — session token, expiry, client metadata, cascades on user deletion.
- `Account` (table `account`) — provider accounts and credentials, cascades on user deletion.
- `Verification` (table `verification`) — verification identifiers/values and expiry.

## Integrity Rules

- Categories cannot be deleted while they still have books.
- Books cannot be deleted while referenced by order items.
- Customers cannot be deleted while they have orders.
- Deleting an order cascades to its items, but books are protected from deletion by order-item references.
- Deleting a user sets `Order.createdById` to `null`; deleting an order does not delete the customer or book.
- Order creation/status changes and stock adjustments are performed transactionally; deleting a referenced entity is guarded both in repositories (HTTP `409`) and by database `Restrict` rules.

## Database Workflow

Start local PostgreSQL if needed:

```bash
npm run db:start     # start postgres container
npm run db:stop      # stop postgres container
npm run db:watch     # run postgres in the foreground
npm run db:down      # stop and remove postgres container
```

Apply schema and seed:

```bash
npm run db:generate  # generate Prisma client
npm run db:push      # push schema without creating a migration (local prototyping)
# or: npm run db:migrate  # create/apply development migrations
npm run db:seed      # seed demo owner and sample data
npm run db:studio    # optional Prisma Studio UI
```

The repository already contains an initial migration under `packages/db/prisma/migrations/20261109105623_init/`. Production deployments can apply committed migrations with `prisma migrate deploy` from `packages/db` (`db:migrate:deploy` script in that package).

If seeding fails with Prisma `P2021` (for example the `public.user` table is missing), the schema has not been applied to the configured database; run `db:push` or `db:migrate` first.
