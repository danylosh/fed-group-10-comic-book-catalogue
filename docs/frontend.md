# Frontend

The frontend is a React 19 + TypeScript SPA in `apps/web`, built with Vite 8. It uses TanStack Router for file-based routing, TanStack Query for server state, TanStack Form with Zod for the sign-in and sign-up forms, Tailwind CSS v4, and shared shadcn/Base UI primitives from `packages/ui`.

## Entry and Providers

`apps/web/src/main.tsx` creates the router from the generated route tree with:

- `defaultPreload: "intent"`
- `scrollRestoration: true`
- a shared pending component (`Loader`) for route transitions

`apps/web/src/routes/__root.tsx` wraps the app with:

- a `QueryClient` created in a state initializer (`staleTime: 15s`, `retry: 1`, no refetch on window focus)
- a theme provider supporting light/dark/system modes
- a Sonner toaster
- global document metadata and a not-found page

## Routes

| Path                     | File                                     | Access    | Description                                                                    |
| ------------------------ | ---------------------------------------- | --------- | ------------------------------------------------------------------------------ |
| `/`                      | `routes/index.tsx`                       | Public    | Redirects to `/dashboard`                                                      |
| `/login`                 | `routes/login.tsx`                       | Public    | Sign-in/sign-up page with demo sign-in; redirects signed-in users to dashboard |
| `/dashboard`             | `routes/_auth/dashboard.tsx`             | Protected | Summary cards, statistics, and recent activity                                 |
| `/catalogue`             | `routes/_auth/catalogue/index.tsx`       | Protected | Searchable, filterable, paginated comic book list                              |
| `/catalogue/$bookId`     | `routes/_auth/catalogue/$bookId.tsx`     | Protected | Book details, edit, and delete actions                                         |
| `/customers`             | `routes/_auth/customers/index.tsx`       | Protected | Searchable, filterable, paginated customer list                                |
| `/customers/$customerId` | `routes/_auth/customers/$customerId.tsx` | Protected | Customer details and management actions                                        |
| `/orders`                | `routes/_auth/orders/index.tsx`          | Protected | Filterable, paginated order list and order creation                            |
| `/orders/$orderId`       | `routes/_auth/orders/$orderId.tsx`       | Protected | Order details, line items, and status updates                                  |

`routes/_auth/route.tsx` is the protected layout. Its `beforeLoad` calls `authClient.getSession()` and redirects to `/login` when no session exists; it returns the session as route context and renders `AppShell`.

## Components

App-specific components live in `apps/web/src/components/` (26 component files) and compose shared primitives from `packages/ui/src/components/`.

- **Shell/navigation:** `app-shell`, `app-sidebar`, `header`, `brand-mark`, `user-menu`, `mode-toggle`, `theme-provider`.
- **Data display:** `stat-card`, `book-cover`, `status-badges`, `pagination`, `page-header`, `empty-state` (including `ErrorState`), `loading-states`, `loader`.
- **Forms and dialogs:** `book-form-dialog`, `customer-form-dialog`, `category-manager-dialog`, `order-form-dialog`, `confirm-dialog`, `order-status-control`, `form-field`, `filter-select`, `search-input`, `sign-in-form`, `sign-up-form`.

Shared UI primitives include buttons, cards, dialogs, dropdown menus, inputs, labels, selects, tables, tabs, textareas, tooltips, skeletons, badges, separators, and Sonner integration. Design tokens and global styles are in `packages/ui/src/styles/globals.css`.

## State Management

- **Server state:** React Query hooks in `apps/web/src/lib/queries.ts`. Query keys are centralized in `queryKeys` for books, categories, customers, orders, and the statistics summary. List queries use `keepPreviousData` to keep tables stable while paging/filtering, and mutations invalidate related lists/details (plus summary where relevant).
- **Route/session state:** the authenticated session is loaded in `_auth/route.tsx` and exposed through router context; the sidebar/user menu consume session data.
- **Component state:** search text, filters, sorting, current page, and dialog open/selected-record state are local to route pages. Debounced search uses the custom `useDebouncedValue` hook.
- **Theme state:** managed by `ThemeProvider` and toggled with `ModeToggle`.

## API Client

`apps/web/src/lib/api.ts` defines a typed client grouped by resource (`api.books`, `api.categories`, `api.customers`, `api.orders`, `api.statistics`).

- Base URL: `${getServerUrl()}/api`; `getServerUrl()` resolves `VITE_SERVER_URL` for the browser (stripping trailing slashes).
- Requests always include `credentials: "include"` and JSON headers.
- Query values are serialized with `URLSearchParams`, with empty values omitted and dates converted to ISO strings.
- Non-2xx responses and network failures throw `ApiError(message, status)`. Network failures use status `0` and a message asking the user to check that the API server is running.
- Error messages prefer `{ message }` from JSON, then short text bodies, then a generic status message.

`apps/web/src/lib/auth-client.ts` creates the Better Auth client pointed at `${getServerUrl()}/api/auth`.

## Forms and Validation

Sign-in and sign-up use TanStack Form with Zod schemas defined in the form components. The book, customer, category, and order dialogs keep their values in local component state and validate them by hand. The book and customer dialogs show inline errors through the reusable `FormField` component, with rules that mirror the shared request validators. Mutations show success/error toasts and keep dialogs open on failure; loading buttons show spinners and are disabled while submitting.

Shared formatters in `apps/web/src/lib/format.ts` handle currency, dates/timestamps, initials, pluralization, and error-message extraction. Labels and badge styles for conditions, memberships, and order statuses live in `apps/web/src/lib/constants.ts`.

## Styling and Accessibility

- Tailwind CSS v4 is wired through `@tailwindcss/vite`; global tokens and base styles are imported from the shared UI package.
- Components use responsive layouts (mobile-friendly navigation/drawers, responsive grids and tables) and support light/dark themes.
- Accessibility practices include semantic landmarks, route/document titles, explicit labels and error descriptions, `aria-pressed` on status controls, accessible clear-button labeling in search inputs, `aria-hidden` on decorative cover art, focus-managed dialogs/menus from the UI primitives, and status/loading announcements with loading indicators.

## Adding UI

- Add shared primitives from the repo root: `npx shadcn@latest add <component> -c packages/ui`.
- Import shared components with the package alias, e.g. `@comic-book-catalogue/ui/components/button`.
- Add app-specific blocks inside `apps/web/src/components/` and keep new domain types/validators in `packages/types` when they are shared with the server.
