import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { act, renderHook, waitFor } from "@testing-library/react";
import type { ReactNode } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { api } from "@/lib/api";
import {
	queryKeys,
	useAllBooks,
	useBook,
	useBooks,
	useCreateBook,
	useSummary,
} from "@/lib/queries";

vi.mock("@/lib/api", () => ({
	api: {
		books: {
			list: vi.fn(),
			get: vi.fn(),
			create: vi.fn(),
			update: vi.fn(),
			remove: vi.fn(),
		},
		categories: {
			list: vi.fn(),
			create: vi.fn(),
			update: vi.fn(),
			remove: vi.fn(),
		},
		customers: {
			list: vi.fn(),
			get: vi.fn(),
			create: vi.fn(),
			update: vi.fn(),
			remove: vi.fn(),
		},
		orders: {
			list: vi.fn(),
			get: vi.fn(),
			create: vi.fn(),
			updateStatus: vi.fn(),
		},
		statistics: {
			summary: vi.fn(),
		},
	},
}));

let activeClient: QueryClient;

function TestQueryProvider({ children }: { children: ReactNode }) {
	return (
		<QueryClientProvider client={activeClient}>{children}</QueryClientProvider>
	);
}

function createWrapper() {
	const queryClient = new QueryClient({
		defaultOptions: {
			queries: { retry: false },
			mutations: { retry: false },
		},
	});
	activeClient = queryClient;

	return { queryClient, Wrapper: TestQueryProvider };
}

describe("queryKeys", () => {
	it("builds stable keys for each resource", () => {
		expect(queryKeys.books.root).toEqual(["books"]);
		expect(queryKeys.books.list({ page: 1 })).toEqual([
			"books",
			"list",
			{ page: 1 },
		]);
		expect(queryKeys.books.detail("book-1")).toEqual([
			"books",
			"detail",
			"book-1",
		]);
		expect(queryKeys.categories.root).toEqual(["categories"]);
		expect(queryKeys.customers.detail("customer-1")).toEqual([
			"customers",
			"detail",
			"customer-1",
		]);
		expect(queryKeys.orders.list({ status: "NEW" })).toEqual([
			"orders",
			"list",
			{ status: "NEW" },
		]);
		expect(queryKeys.summary).toEqual(["statistics", "summary"]);
	});
});

describe("query hooks", () => {
	beforeEach(() => {
		vi.mocked(api.books.list).mockResolvedValue({
			items: [],
			total: 0,
			page: 1,
			pageSize: 20,
		});
		vi.mocked(api.books.get).mockResolvedValue({ id: "book-1" } as never);
		vi.mocked(api.books.create).mockResolvedValue({ id: "book-2" } as never);
		vi.mocked(api.statistics.summary).mockResolvedValue({
			totalBooks: 1,
			totalCustomers: 2,
			totalOrders: 3,
			inventoryValue: 4,
		});
	});

	it("loads books with the provided params", async () => {
		const { Wrapper } = createWrapper();
		const params = { page: 2, pageSize: 10, search: "saga" };

		const { result } = renderHook(() => useBooks(params), {
			wrapper: Wrapper,
		});

		await waitFor(() => expect(result.current.isSuccess).toBe(true));
		expect(api.books.list).toHaveBeenCalledWith(params);
	});

	it("loads all books with fixed sorting", async () => {
		const { Wrapper } = createWrapper();

		const { result } = renderHook(() => useAllBooks(), { wrapper: Wrapper });

		await waitFor(() => expect(result.current.isSuccess).toBe(true));
		expect(api.books.list).toHaveBeenCalledWith({
			page: 1,
			pageSize: 100,
			sortBy: "title",
			sortOrder: "asc",
		});
	});

	it("does not fetch a book without an id", () => {
		const { Wrapper } = createWrapper();

		const { result } = renderHook(() => useBook(undefined), {
			wrapper: Wrapper,
		});

		expect(result.current.fetchStatus).toBe("idle");
		expect(api.books.get).not.toHaveBeenCalled();
	});

	it("fetches a book by id", async () => {
		const { Wrapper } = createWrapper();

		const { result } = renderHook(() => useBook("book-1"), {
			wrapper: Wrapper,
		});

		await waitFor(() => expect(result.current.isSuccess).toBe(true));
		expect(api.books.get).toHaveBeenCalledWith("book-1");
	});

	it("loads the statistics summary", async () => {
		const { Wrapper } = createWrapper();

		const { result } = renderHook(() => useSummary(), { wrapper: Wrapper });

		await waitFor(() => expect(result.current.isSuccess).toBe(true));
		expect(api.statistics.summary).toHaveBeenCalledTimes(1);
	});

	it("invalidates related queries after creating a book", async () => {
		const { queryClient, Wrapper } = createWrapper();
		const invalidateSpy = vi.spyOn(queryClient, "invalidateQueries");

		const { result } = renderHook(() => useCreateBook(), {
			wrapper: Wrapper,
		});

		act(() => {
			result.current.mutate({
				title: "Saga",
				author: "Brian K. Vaughan",
				publisher: "Image Comics",
				publicationYear: 2012,
				condition: "MINT",
				price: 19.99,
				stock: 2,
				categoryId: "category-1",
			});
		});

		await waitFor(() => expect(result.current.isSuccess).toBe(true));
		expect(invalidateSpy).toHaveBeenCalledWith({ queryKey: ["books"] });
		expect(invalidateSpy).toHaveBeenCalledWith({ queryKey: ["categories"] });
		expect(invalidateSpy).toHaveBeenCalledWith({
			queryKey: queryKeys.summary,
		});
	});
});
