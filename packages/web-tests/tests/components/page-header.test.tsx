import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { PageHeader } from "@/components/page-header";

describe("PageHeader", () => {
	it("renders eyebrow, title, description and actions", () => {
		render(
			<PageHeader
				actions={<button type="button">Add comic</button>}
				description="Manage the catalogue"
				eyebrow="Inventory"
				title="Catalogue"
			/>,
		);

		expect(screen.getByText("Inventory")).toBeInTheDocument();
		expect(
			screen.getByRole("heading", { level: 1, name: "Catalogue" }),
		).toBeInTheDocument();
		expect(screen.getByText("Manage the catalogue")).toBeInTheDocument();
		expect(
			screen.getByRole("button", { name: "Add comic" }),
		).toBeInTheDocument();
	});

	it("omits optional eyebrow, description and actions", () => {
		render(<PageHeader title="Orders" />);

		expect(
			screen.getByRole("heading", { level: 1, name: "Orders" }),
		).toBeInTheDocument();
		expect(screen.queryByRole("button")).not.toBeInTheDocument();
	});
});
