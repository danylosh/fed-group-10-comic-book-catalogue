import { Button } from "@comic-book-catalogue/ui/components/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@comic-book-catalogue/ui/components/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@comic-book-catalogue/ui/components/table";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import {
  AlertTriangle,
  ArrowRight,
  BookOpenText,
  CircleDollarSign,
  Plus,
  ReceiptText,
  ShoppingCart,
  Users,
} from "lucide-react";
import { useState } from "react";

import { BookCover } from "@/components/book-cover";
import { BookFormDialog } from "@/components/book-form-dialog";
import { CardsLoading, TableLoading } from "@/components/loading-states";
import { OrderFormDialog } from "@/components/order-form-dialog";
import { PageHeader } from "@/components/page-header";
import { StatCard } from "@/components/stat-card";
import { ConditionBadge, OrderStatusBadge } from "@/components/status-badges";
import { formatCurrency, formatDate, getInitials } from "@/lib/format";
import {
  useAllBooks,
  useCategories,
  useOrders,
  useSummary,
} from "@/lib/queries";

export const Route = createFileRoute("/_auth/dashboard")({
  component: DashboardPage,
});

function DashboardPage() {
  const { session } = Route.useRouteContext();
  const navigate = useNavigate();
  const [bookDialogOpen, setBookDialogOpen] = useState(false);
  const [orderDialogOpen, setOrderDialogOpen] = useState(false);

  const summaryQuery = useSummary();
  const categoriesQuery = useCategories();
  const booksQuery = useAllBooks();
  const recentOrdersQuery = useOrders({
    page: 1,
    pageSize: 5,
    sortBy: "orderDate",
    sortOrder: "desc",
  });

  const summary = summaryQuery.data;
  const categories = categoriesQuery.data ?? [];
  const books = booksQuery.data?.items ?? [];
  const recentOrders = recentOrdersQuery.data?.items ?? [];
  const lowStockBooks = [...books]
    .filter((book) => book.stock <= 3)
    .sort((first, second) => first.stock - second.stock)
    .slice(0, 5);

  const user = session.data?.user;
  const firstName = user?.name?.split(" ")[0] ?? "there";
  const today = new Intl.DateTimeFormat("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
  }).format(new Date());
  const hour = new Date().getHours();
  const greeting =
    hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening";
  const maxCategoryCount = Math.max(
    ...categories.map((category) => category.bookCount),
    1,
  );

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow={today}
        title={`${greeting}, ${firstName}.`}
        description="A quick look at the catalogue, clientele and what needs attention at the counter."
        actions={
          <>
            <Button variant="outline" onClick={() => setBookDialogOpen(true)}>
              <Plus className="size-3.5" />
              Add comic
            </Button>
            <Button onClick={() => setOrderDialogOpen(true)}>
              <ShoppingCart className="size-3.5" />
              New order
            </Button>
          </>
        }
      />

      {summaryQuery.isLoading ? (
        <CardsLoading />
      ) : summaryQuery.isError ? (
        <div className="border border-rose-500/30 bg-rose-500/5 p-4 text-sm text-rose-700 dark:text-rose-300">
          Summary data is unavailable.{" "}
          <button
            type="button"
            className="font-medium underline underline-offset-4"
            onClick={() => summaryQuery.refetch()}
          >
            Try again
          </button>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard
            label="Comic books"
            value={summary?.totalBooks ?? 0}
            hint={`${categories.length} categories · ${books.filter((book) => book.stock <= 3).length} low stock`}
            icon={BookOpenText}
            accent="amber"
          />
          <StatCard
            label="Customers"
            value={summary?.totalCustomers ?? 0}
            hint={
              (summary?.totalCustomers ?? 0) > 0
                ? "Collectors on the books"
                : "Build your clientele"
            }
            icon={Users}
            accent="sky"
          />
          <StatCard
            label="Orders"
            value={summary?.totalOrders ?? 0}
            hint="All-time orders recorded"
            icon={ReceiptText}
            accent="violet"
          />
          <StatCard
            label="Inventory value"
            value={formatCurrency(summary?.inventoryValue ?? 0)}
            hint="Price × copies on the shelf"
            icon={CircleDollarSign}
            accent="emerald"
          />
        </div>
      )}

      <div className="grid gap-4 xl:grid-cols-[1.65fr_1fr]">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle>Recent orders</CardTitle>
              <CardDescription>
                The latest activity at the counter.
              </CardDescription>
            </div>
            <Button
              variant="ghost"
              size="sm"
              nativeButton={false}
              render={<Link to="/orders" />}
            >
              View all
              <ArrowRight className="size-3.5" />
            </Button>
          </CardHeader>
          <CardContent>
            {recentOrdersQuery.isLoading ? (
              <TableLoading columns={5} rows={4} />
            ) : recentOrdersQuery.isError ? (
              <p className="text-muted-foreground py-6 text-center text-xs">
                Could not load recent orders.
              </p>
            ) : recentOrders.length === 0 ? (
              <div className="py-10 text-center">
                <p className="text-sm font-medium">No orders yet</p>
                <p className="text-muted-foreground mt-1 text-xs">
                  Create the first order from the button above.
                </p>
              </div>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Order</TableHead>
                    <TableHead>Customer</TableHead>
                    <TableHead className="hidden sm:table-cell">Date</TableHead>
                    <TableHead className="text-right">Total</TableHead>
                    <TableHead className="text-right">Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {recentOrders.map((order) => (
                    <TableRow key={order.id}>
                      <TableCell>
                        <Link
                          to="/orders/$orderId"
                          params={{ orderId: order.id }}
                          className="font-mono text-[11px] font-medium underline-offset-4 hover:underline"
                        >
                          #{String(order.orderNumber).padStart(4, "0")}
                        </Link>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <span className="bg-muted flex size-6 shrink-0 items-center justify-center text-[9px] font-semibold">
                            {getInitials(
                              order.customer.firstName,
                              order.customer.lastName,
                            )}
                          </span>
                          <span className="max-w-32 truncate">
                            {order.customer.firstName} {order.customer.lastName}
                          </span>
                        </div>
                      </TableCell>
                      <TableCell className="text-muted-foreground hidden sm:table-cell">
                        {formatDate(order.orderDate)}
                      </TableCell>
                      <TableCell className="text-right font-medium tabular-nums">
                        {formatCurrency(order.totalPrice)}
                      </TableCell>
                      <TableCell className="text-right">
                        <OrderStatusBadge status={order.status} />
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <AlertTriangle className="size-3.5 text-amber-600" />
              Low stock
            </CardTitle>
            <CardDescription>
              Three copies or fewer left on the shelf.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {booksQuery.isLoading ? (
              <TableLoading columns={2} rows={4} />
            ) : booksQuery.isError ? (
              <div className="py-6 text-center">
                <p className="text-sm font-medium text-rose-600">
                  Could not load inventory.
                </p>
                <button
                  type="button"
                  className="mt-2 text-xs font-medium underline underline-offset-4"
                  onClick={() => booksQuery.refetch()}
                >
                  Try again
                </button>
              </div>
            ) : lowStockBooks.length === 0 ? (
              <div className="border-border border border-dashed py-8 text-center">
                <p className="text-sm font-medium">Shelves look healthy</p>
                <p className="text-muted-foreground mt-1 text-xs">
                  Every title has more than three copies.
                </p>
              </div>
            ) : (
              lowStockBooks.map((book) => (
                <Link
                  key={book.id}
                  to="/catalogue/$bookId"
                  params={{ bookId: book.id }}
                  className="border-border bg-muted/20 hover:bg-muted/50 flex items-center gap-3 border p-2 transition-colors"
                >
                  <BookCover title={book.title} className="w-8" />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-xs font-medium">{book.title}</p>
                    <p className="text-muted-foreground mt-0.5 truncate text-[10px]">
                      {book.author}
                    </p>
                  </div>
                  <div className="flex shrink-0 flex-col items-end gap-1">
                    <ConditionBadge
                      condition={book.condition}
                      className="h-4 px-1.5 text-[9px]"
                    />
                    <span className="font-mono text-[9px] text-amber-700 dark:text-amber-300">
                      {book.stock} left
                    </span>
                  </div>
                </Link>
              ))
            )}
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Category breakdown</CardTitle>
          <CardDescription>
            Where the catalogue is concentrated right now.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {categoriesQuery.isLoading ? (
            <TableLoading columns={2} rows={4} />
          ) : categories.length === 0 ? (
            <p className="text-muted-foreground py-6 text-center text-xs">
              No categories have been created yet.
            </p>
          ) : (
            <div className="grid gap-x-8 gap-y-4 sm:grid-cols-2">
              {categories.map((category) => (
                <div key={category.id} className="space-y-1.5">
                  <div className="flex items-center justify-between gap-3">
                    <span className="text-xs font-medium">{category.name}</span>
                    <span className="text-muted-foreground font-mono text-[10px]">
                      {category.bookCount}{" "}
                      {category.bookCount === 1 ? "title" : "titles"}
                    </span>
                  </div>
                  <div className="bg-muted h-1.5 overflow-hidden">
                    <div
                      className="h-full bg-amber-500"
                      style={{
                        width: `${Math.max((category.bookCount / maxCategoryCount) * 100, 4)}%`,
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      <BookFormDialog
        open={bookDialogOpen}
        onOpenChange={setBookDialogOpen}
        categories={categories}
      />
      <OrderFormDialog
        open={orderDialogOpen}
        onOpenChange={setOrderDialogOpen}
        onCreated={(order) =>
          navigate({ to: "/orders/$orderId", params: { orderId: order.id } })
        }
      />
    </div>
  );
}
