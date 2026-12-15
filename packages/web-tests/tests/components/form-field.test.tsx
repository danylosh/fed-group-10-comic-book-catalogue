import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { FormField } from "@/components/form-field";

describe("FormField", () => {
	it("renders a label, child input and hint", () => {
		render(
			<FormField hint="Enter the selling price" htmlFor="price" label="Price">
				<input id="price" />
			</FormField>,
		);

		expect(screen.getByLabelText("Price")).toBeInTheDocument();
		expect(screen.getByText("Enter the selling price")).toBeInTheDocument();
	});

	it("shows the error instead of the hint", () => {
		render(
			<FormField
				error="Price is required"
				hint="Enter the selling price"
				htmlFor="price"
				label="Price"
			>
				<input id="price" />
			</FormField>,
		);

		expect(screen.getByText("Price is required")).toBeInTheDocument();
		expect(
			screen.queryByText("Enter the selling price"),
		).not.toBeInTheDocument();
	});
});
