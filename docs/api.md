# API Reference

Base URL in local development: `http://localhost:3002/api`

All feature endpoints require an authenticated Better Auth session cookie. Unauthenticated requests receive `401` with `{ "message": "Unauthorized" }`. Input validation runs before the session check, so a malformed request returns `400` even without a session. The web client sends cookies with `credentials: "include"`.

OpenAPI metadata is generated from the same route definitions and Zod schemas and served at `GET /api/openapi`.

## Authentication

Better Auth is mounted at `/api/auth/*` (handled by `auth.handler`). It provides email/password sign-up, sign-in, session retrieval, and sign-out endpoints used by `apps/web/src/lib/auth-client.ts`. The auth pages and demo sign-in use these endpoints.

## Health and Metadata

| Method | Path           | Auth | Response                                   |
| ------ | -------------- | ---- | ------------------------------------------ |
| `GET`  | `/api/openapi` | No   | Generated OpenAPI document                 |
| `GET`  | `/health`      | No   | `{ "status": "ok" }` after a database ping |
| `GET`  | `/`            | No   | Plain text `OK`                            |

## Books

Base path: `/api/books`

| Method   | Path   | Description                                      |
| -------- | ------ | ------------------------------------------------ |
| `GET`    | `/`    | List books with filters, sorting, and pagination |
| `POST`   | `/`    | Create a book (`201`)                            |
| `GET`    | `/:id` | Get a book by UUID                               |
| `PATCH`  | `/:id` | Partially update a book                          |
| `DELETE` | `/:id` | Delete a book; returns its id                    |

List query parameters:

| Parameter              | Type             | Rules/default                                                                 |
| ---------------------- | ---------------- | ----------------------------------------------------------------------------- |
| `search`               | string           | Trimmed, non-empty when supplied                                              |
| `categoryId`           | UUID             | Optional                                                                      |
| `condition`            | enum             | `MINT`, `NEAR_MINT`, `VERY_FINE`, `FINE`, `VERY_GOOD`, `GOOD`, `FAIR`, `POOR` |
| `minPrice`, `maxPrice` | number           | Non-negative; coerced from query string                                       |
| `sortBy`               | enum             | `title`, `publicationYear`, `price`, `createdAt`; default `createdAt`         |
| `sortOrder`            | enum             | `asc`, `desc`; default `desc`                                                 |
| `page`                 | positive integer | Default `1`                                                                   |
| `pageSize`             | positive integer | Maximum `100`; default `20`                                                   |

Create body:

```json
{
	"title": "Watchmen",
	"author": "Alan Moore",
	"publisher": "DC Comics",
	"publicationYear": 1987,
	"condition": "VERY_FINE",
	"price": 34.5,
	"stock": 3,
	"categoryId": "<category-uuid>"
}
```

`condition` defaults to `GOOD`; `stock` defaults to `0`. `publicationYear` must be an integer from 1900 through the next calendar year. Update accepts a partial create body. Delete returns `409` when the book appears in an order.

## Categories

Base path: `/api/categories`

| Method   | Path   | Description                              |
| -------- | ------ | ---------------------------------------- |
| `GET`    | `/`    | List categories; optional `search` query |
| `POST`   | `/`    | Create a category (`201`)                |
| `GET`    | `/:id` | Get a category                           |
| `PATCH`  | `/:id` | Update a category                        |
| `DELETE` | `/:id` | Delete a category; returns its id        |

Create/update body: `{ "name": "Manga" }` (trimmed, non-empty, unique). Delete returns `409` (`This category still has books`) if the category is in use.

## Customers

Base path: `/api/customers`

| Method   | Path   | Description                                          |
| -------- | ------ | ---------------------------------------------------- |
| `GET`    | `/`    | List customers with filters, sorting, and pagination |
| `POST`   | `/`    | Create a customer (`201`)                            |
| `GET`    | `/:id` | Get a customer                                       |
| `PATCH`  | `/:id` | Partially update a customer                          |
| `DELETE` | `/:id` | Delete a customer; returns its id                    |

List query parameters:

| Parameter           | Type              | Rules/default                                                      |
| ------------------- | ----------------- | ------------------------------------------------------------------ |
| `search`            | string            | Optional                                                           |
| `membership`        | enum              | `NONE`, `BASIC`, `PREMIUM`                                         |
| `sortBy`            | enum              | `firstName`, `lastName`, `email`, `createdAt`; default `createdAt` |
| `sortOrder`         | enum              | `asc`, `desc`; default `desc`                                      |
| `page` / `pageSize` | positive integers | Defaults `1` / `20`; page size maximum `100`                       |

Create body:

```json
{
	"firstName": "Ada",
	"lastName": "Lovelace",
	"email": "ada@example.com",
	"phoneNumber": "+1 555 0100",
	"membership": "BASIC"
}
```

`phoneNumber` must be at least 5 characters; `membership` defaults to `NONE`; email must be unique. Delete returns `409` (`This customer has orders`) if orders reference the customer.

## Orders

Base path: `/api/orders`

| Method  | Path          | Description                                       |
| ------- | ------------- | ------------------------------------------------- |
| `GET`   | `/`           | List orders with filters, sorting, and pagination |
| `POST`  | `/`           | Create an order (`201`)                           |
| `GET`   | `/:id`        | Get an order with its line items                  |
| `PATCH` | `/:id/status` | Update order status                               |

List query parameters:

| Parameter            | Type              | Rules/default                                                                                                                                         |
| -------------------- | ----------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------- |
| `search`             | string            | Matches customer first/last name, book title, or positive integer order number                                                                        |
| `customerId`         | UUID              | Optional                                                                                                                                              |
| `status`             | enum              | `NEW`, `PROCESSING`, `COMPLETED`, `CANCELLED`                                                                                                         |
| `dateFrom`, `dateTo` | date              | Coerced to a timestamp; inclusive bounds on `orderDate`. A date-only value means 00:00 UTC, so a date-only `dateTo` excludes later orders on that day |
| `sortBy`             | enum              | `orderNumber`, `orderDate`, `totalPrice`; default `orderDate`                                                                                         |
| `sortOrder`          | enum              | `asc`, `desc`; default `desc`                                                                                                                         |
| `page` / `pageSize`  | positive integers | Defaults `1` / `20`; page size maximum `100`                                                                                                          |

Create body:

```json
{
	"customerId": "<customer-uuid>",
	"items": [
		{ "bookId": "<book-uuid-1>", "quantity": 2 },
		{ "bookId": "<book-uuid-2>", "quantity": 1 }
	]
}
```

At least one item is required and quantities are positive integers. Duplicate `bookId` entries are merged. The server stores the current book price as `unitPrice`, computes `totalPrice`, associates the authenticated user as creator, and decrements stock atomically. Missing books return `404`; insufficient stock returns `409` (`Not enough stock`).

Status update body:

```json
{ "status": "PROCESSING" }
```

Status transitions are transactional and guarded against concurrent updates (`409 Order changed, try again`). Cancelling restores stock; un-cancelling takes stock again.

## Statistics

Base path: `/api/statistics`

| Method | Path       | Description      |
| ------ | ---------- | ---------------- |
| `GET`  | `/summary` | Catalogue totals |

Response shape:

```json
{
	"totalBooks": 42,
	"totalCustomers": 12,
	"totalOrders": 18,
	"inventoryValue": 15420.5
}
```

`inventoryValue` is the sum of `price * stock` over all books, converted to a number.

## Error Format

The response body depends on where the error comes from:

| Source                         | Status       | Body                                                                                      |
| ------------------------------ | ------------ | ----------------------------------------------------------------------------------------- |
| Auth middleware                | `401`        | JSON `{ "message": "Unauthorized" }`                                                      |
| Request validation             | `400`        | JSON with `success: false`, the received `data`, and an `error` list of validation issues |
| Domain rules (`HTTPException`) | `404`, `409` | Plain text, for example `This book is in an order`                                        |
| Unhandled errors               | `500`        | Plain text `Internal Server Error`                                                        |

The web client turns all of these into an `ApiError`.

Common status codes:

- `400` — request validation failure
- `401` — missing/invalid session
- `404` — resource not found (`Book not found: <id>`, `Order not found`, etc.)
- `409` — conflicts (referenced records, insufficient stock, concurrent status change)
- `500` — unexpected server errors

### Known limitations

Some database errors are not mapped to a specific status yet and return `500`:

- a duplicate category name or customer email
- updating or deleting a book, category, or customer that does not exist
- updating the status of an order that does not exist
- using a `categoryId` or `customerId` that does not exist when saving a book or creating an order

Response schemas are defined in `packages/types/src/<resource>/response/` and shared by server controllers and the frontend API client.
