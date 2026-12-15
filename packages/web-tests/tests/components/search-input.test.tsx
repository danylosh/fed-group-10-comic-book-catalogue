import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";

import { SearchInput } from "@/components/search-input";

describe("SearchInput", () => {
	it("renders the current value and placeholder", () => {
		render(
			<SearchInput
				onValueChange={vi.fn()}
				placeholder="Search catalogue"
				value="saga"
			/>,
		);

		const input = screen.getByRole("searchbox");
		expect(input).toHaveValue("saga");
		expect(input).toHaveAttribute("placeholder", "Search catalogue");
	});

	it("calls onValueChange when typing", async () => {
		const user = userEvent.setup();
		const onValueChange = vi.fn();

		render(<SearchInput onValueChange={onValueChange} value="" />);

		await user.type(screen.getByRole("searchbox"), "m");

		expect(onValueChange).toHaveBeenCalledWith("m");
	});

	it("only shows the clear button when there is a value", async () => {
		const user = userEvent.setup();
		const onValueChange = vi.fn();
		const { rerender } = render(
			<SearchInput onValueChange={onValueChange} value="" />,
		);

		expect(
			screen.queryByRole("button", { name: "Clear search" }),
		).not.toBeInTheDocument();

		rerender(<SearchInput onValueChange={onValueChange} value="saga" />);
		await user.click(screen.getByRole("button", { name: "Clear search" }));

		expect(onValueChange).toHaveBeenCalledWith("");
	});
});
