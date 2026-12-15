import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { Pagination } from "@/components/pagination";

describe("Pagination", () => {
	it("shows the current item range and page count", () => {
		render(
			<Pagination onPageChange={vi.fn()} page={2} pageSize={10} total={25} />,
		);

		expect(
			screen.getByText((_, element) =>
				Boolean(
					element?.tagName === "P" &&
						element.textContent?.replace(/\s+/g, " ").trim() ===
							"Showing 11–20 of 25",
				),
			),
		).toBeInTheDocument();
		expect(screen.getByText("2 / 3")).toBeInTheDocument();
	});

	it("calls onPageChange for previous and next", () => {
		const onPageChange = vi.fn();

		render(
			<Pagination
				onPageChange={onPageChange}
				page={2}
				pageSize={10}
				total={25}
			/>,
		);

		fireEvent.click(screen.getByRole("button", { name: "Previous" }));
		expect(onPageChange).toHaveBeenLastCalledWith(1);

		fireEvent.click(screen.getByRole("button", { name: "Next" }));
		expect(onPageChange).toHaveBeenLastCalledWith(3);
	});

	it("disables previous on the first page and next on the last page", () => {
		const { rerender } = render(
			<Pagination onPageChange={vi.fn()} page={1} pageSize={10} total={5} />,
		);

		expect(screen.getByRole("button", { name: "Previous" })).toBeDisabled();
		expect(screen.getByRole("button", { name: "Next" })).toBeDisabled();
		expect(screen.getByText("1 / 1")).toBeInTheDocument();

		rerender(
			<Pagination onPageChange={vi.fn()} page={3} pageSize={10} total={25} />,
		);
		expect(screen.getByRole("button", { name: "Previous" })).toBeEnabled();
		expect(screen.getByRole("button", { name: "Next" })).toBeDisabled();
	});

	it("renders an empty range when there are no items", () => {
		render(
			<Pagination onPageChange={vi.fn()} page={1} pageSize={10} total={0} />,
		);

		expect(
			screen.getByText((_, element) =>
				Boolean(
					element?.tagName === "P" &&
						element.textContent?.replace(/\s+/g, " ").trim() ===
							"Showing 0–0 of 0",
				),
			),
		).toBeInTheDocument();
	});
});
