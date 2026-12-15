import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { ApiError, api } from "@/lib/api";

const API_URL = "http://localhost:3002/api";

function mockResponse({
	body = "",
	ok = true,
	status = 200,
}: {
	body?: string;
	ok?: boolean;
	status?: number;
}) {
	return {
		ok,
		status,
		text: vi.fn().mockResolvedValue(body),
	};
}

describe("api client", () => {
	const fetchMock = vi.fn();

	beforeEach(() => {
		vi.stubGlobal("fetch", fetchMock);
	});

	afterEach(() => {
		vi.unstubAllGlobals();
		fetchMock.mockReset();
	});

	it("builds query strings and omits empty values", async () => {
		fetchMock.mockResolvedValueOnce(
			mockResponse({ body: JSON.stringify({ items: [], total: 0 }) }),
		);

		await api.books.list({
			search: "sandman",
			page: 2,
			minPrice: 10,
			condition: undefined,
			categoryId: null as unknown as string,
			sortBy: "" as never,
		});

		expect(fetchMock).toHaveBeenCalledWith(
			`${API_URL}/books?search=sandman&page=2&minPrice=10`,
			expect.objectContaining({
				credentials: "include",
				headers: { "Content-Type": "application/json" },
			}),
		);
	});

	it("serializes dates in query strings as ISO values", async () => {
		fetchMock.mockResolvedValueOnce(
			mockResponse({ body: JSON.stringify({ items: [], total: 0 }) }),
		);

		await api.orders.list({
			dateFrom: new Date("2024-01-02T03:04:05.000Z"),
			status: undefined,
		});

		expect(fetchMock).toHaveBeenCalledWith(
			`${API_URL}/orders?dateFrom=2024-01-02T03%3A04%3A05.000Z`,
			expect.any(Object),
		);
	});

	it("sends JSON bodies for create and update requests", async () => {
		fetchMock
			.mockResolvedValueOnce(
				mockResponse({ body: JSON.stringify({ id: "book-1" }) }),
			)
			.mockResolvedValueOnce(
				mockResponse({ body: JSON.stringify({ id: "book-1" }) }),
			);

		await api.books.create({
			title: "Saga",
			author: "Brian K. Vaughan",
			publisher: "Image Comics",
			publicationYear: 2012,
			condition: "MINT",
			price: 19.99,
			stock: 2,
			categoryId: "category-1",
		});
		await api.books.update("book-1", { title: "Saga Deluxe" });

		expect(fetchMock).toHaveBeenNthCalledWith(1, `${API_URL}/books`, {
			method: "POST",
			body: JSON.stringify({
				title: "Saga",
				author: "Brian K. Vaughan",
				publisher: "Image Comics",
				publicationYear: 2012,
				condition: "MINT",
				price: 19.99,
				stock: 2,
				categoryId: "category-1",
			}),
			credentials: "include",
			headers: { "Content-Type": "application/json" },
		});
		expect(fetchMock).toHaveBeenNthCalledWith(2, `${API_URL}/books/book-1`, {
			method: "PATCH",
			body: JSON.stringify({ title: "Saga Deluxe" }),
			credentials: "include",
			headers: { "Content-Type": "application/json" },
		});
	});

	it("supports order status updates and delete requests", async () => {
		fetchMock
			.mockResolvedValueOnce(
				mockResponse({ body: JSON.stringify({ id: "order-1" }) }),
			)
			.mockResolvedValueOnce(
				mockResponse({ body: JSON.stringify({ id: "book-1" }) }),
			)
			.mockResolvedValueOnce(
				mockResponse({ body: JSON.stringify([{ id: "cat-1" }]) }),
			);

		await api.orders.updateStatus("order-1", { status: "COMPLETED" });
		await api.books.remove("book-1");
		await api.categories.remove("cat-1");

		expect(fetchMock).toHaveBeenNthCalledWith(
			1,
			`${API_URL}/orders/order-1/status`,
			expect.objectContaining({
				method: "PATCH",
				body: JSON.stringify({ status: "COMPLETED" }),
			}),
		);
		expect(fetchMock).toHaveBeenNthCalledWith(
			2,
			`${API_URL}/books/book-1`,
			expect.objectContaining({ method: "DELETE" }),
		);
		expect(fetchMock).toHaveBeenNthCalledWith(
			3,
			`${API_URL}/categories/cat-1`,
			expect.objectContaining({ method: "DELETE" }),
		);
	});

	it("returns null for an empty successful response", async () => {
		fetchMock.mockResolvedValueOnce(mockResponse({ body: "", status: 204 }));

		await expect(api.statistics.summary()).resolves.toBeNull();
	});

	it("returns plain text when a successful response is not JSON", async () => {
		fetchMock.mockResolvedValueOnce(mockResponse({ body: "plain text" }));

		await expect(api.categories.list()).resolves.toBe("plain text");
	});

	it("throws an ApiError with the server message", async () => {
		fetchMock.mockResolvedValueOnce(
			mockResponse({
				ok: false,
				status: 404,
				body: JSON.stringify({ message: "Book not found" }),
			}),
		);

		await expect(api.books.get("missing")).rejects.toMatchObject({
			name: "ApiError",
			message: "Book not found",
			status: 404,
		});
	});

	it("uses short plain-text error bodies as the message", async () => {
		fetchMock.mockResolvedValueOnce(
			mockResponse({ ok: false, status: 400, body: "Bad input" }),
		);

		await expect(api.categories.create({ name: "" })).rejects.toMatchObject({
			message: "Bad input",
			status: 400,
		});
	});

	it("falls back to a generic message for long or structured error bodies", async () => {
		fetchMock
			.mockResolvedValueOnce(
				mockResponse({ ok: false, status: 500, body: "x".repeat(250) }),
			)
			.mockResolvedValueOnce(
				mockResponse({
					ok: false,
					status: 422,
					body: JSON.stringify({ error: "nope" }),
				}),
			);

		await expect(api.books.list()).rejects.toThrow(
			"Request failed with status 500",
		);
		await expect(api.books.list()).rejects.toThrow(
			"Request failed with status 422",
		);
	});

	it("throws status 0 when the server cannot be reached", async () => {
		fetchMock.mockRejectedValueOnce(new TypeError("Failed to fetch"));

		await expect(api.books.list()).rejects.toMatchObject({
			name: "ApiError",
			status: 0,
			message: "Cannot reach the API server. Please check that it is running.",
		});
	});

	it("creates ApiError instances with the right prototype", () => {
		const error = new ApiError("Boom", 503);

		expect(error).toBeInstanceOf(Error);
		expect(error).toBeInstanceOf(ApiError);
		expect(error.name).toBe("ApiError");
		expect(error.status).toBe(503);
	});
});
