import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { OrderStatusControl } from "@/components/order-status-control";
import type { Order } from "@/lib/constants";
import { useUpdateOrderStatus } from "@/lib/queries";

const mutateMock = vi.fn();
const toastSuccess = vi.fn();
const toastError = vi.fn();

let updateState: {
	isPending: boolean;
	variables?: { id: string; status: Order["status"] };
} = { isPending: false };

vi.mock("@/lib/queries", () => ({
	useUpdateOrderStatus: vi.fn(() => ({
		mutate: mutateMock,
		isPending: updateState.isPending,
		variables: updateState.variables,
	})),
}));

vi.mock("sonner", () => ({
	toast: {
		success: (...args: unknown[]) => toastSuccess(...args),
		error: (...args: unknown[]) => toastError(...args),
	},
}));

const order = {
	id: "order-1",
	orderNumber: 42,
	status: "NEW",
	customer: {
		id: "customer-1",
		firstName: "Alice",
		lastName: "Johnson",
		email: "alice@example.com",
	},
	items: [],
	orderDate: "2024-06-15T12:00:00.000Z",
	totalPrice: 25,
	createdAt: "2024-06-15T12:00:00.000Z",
	updatedAt: "2024-06-15T12:00:00.000Z",
} satisfies Order;

describe("OrderStatusControl", () => {
	beforeEach(() => {
		updateState = { isPending: false };
		vi.mocked(useUpdateOrderStatus).mockClear();
	});

	it("renders every status with the current one active", () => {
		render(<OrderStatusControl order={order} />);

		const active = screen.getByRole("button", { name: "New" });
		expect(active).toHaveAttribute("aria-pressed", "true");
		expect(active).toBeDisabled();

		for (const label of ["Processing", "Completed", "Cancelled"]) {
			expect(screen.getByRole("button", { name: label })).toHaveAttribute(
				"aria-pressed",
				"false",
			);
		}
	});

	it("mutates and shows a success toast when a new status is clicked", async () => {
		const user = userEvent.setup();
		mutateMock.mockImplementationOnce((variables, options) => {
			options?.onSuccess?.({ ...order, status: variables.status });
		});

		render(<OrderStatusControl order={order} />);
		await user.click(screen.getByRole("button", { name: "Processing" }));

		expect(mutateMock).toHaveBeenCalledWith(
			{ id: "order-1", status: "PROCESSING" },
			expect.objectContaining({
				onSuccess: expect.any(Function),
				onError: expect.any(Function),
			}),
		);
		expect(toastSuccess).toHaveBeenCalledWith(
			"Order #42 marked as processing.",
		);
	});

	it("shows an error toast when the mutation fails", async () => {
		const user = userEvent.setup();
		mutateMock.mockImplementationOnce((_variables, options) => {
			options?.onError?.(new Error("Update failed"));
		});

		render(<OrderStatusControl order={order} />);
		await user.click(screen.getByRole("button", { name: "Completed" }));

		expect(toastError).toHaveBeenCalledWith("Update failed");
	});

	it("disables all buttons and shows a loader while pending", () => {
		updateState = {
			isPending: true,
			variables: { id: "order-1", status: "PROCESSING" },
		};

		const { container } = render(<OrderStatusControl order={order} />);

		for (const button of screen.getAllByRole("button")) {
			expect(button).toBeDisabled();
		}
		expect(container.querySelector(".animate-spin")).toBeInTheDocument();
	});
});
