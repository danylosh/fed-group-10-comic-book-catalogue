import { fireEvent, render, screen } from "@testing-library/react";
import { BookOpenText } from "lucide-react";
import { describe, expect, it, vi } from "vitest";

import { EmptyState, ErrorState } from "@/components/empty-state";

describe("EmptyState", () => {
	it("renders title, description and action", () => {
		const { container } = render(
			<EmptyState
				action={<button type="button">Add comic</button>}
				description="No items yet"
				icon={BookOpenText}
				title="Catalogue is empty"
			/>,
		);

		expect(screen.getByText("Catalogue is empty")).toBeInTheDocument();
		expect(screen.getByText("No items yet")).toBeInTheDocument();
		expect(
			screen.getByRole("button", { name: "Add comic" }),
		).toBeInTheDocument();
		expect(container.querySelector("svg")).toBeInTheDocument();
	});

	it("omits optional description and action", () => {
		render(<EmptyState icon={BookOpenText} title="Nothing here" />);

		expect(screen.getByText("Nothing here")).toBeInTheDocument();
		expect(screen.queryByRole("button")).not.toBeInTheDocument();
	});
});

describe("ErrorState", () => {
	it("renders the default title and retry action", () => {
		const onRetry = vi.fn();
		render(<ErrorState message="Could not load books" onRetry={onRetry} />);

		expect(screen.getByText("Unable to load data")).toBeInTheDocument();
		expect(screen.getByText("Could not load books")).toBeInTheDocument();

		fireEvent.click(screen.getByRole("button", { name: "Try again" }));
		expect(onRetry).toHaveBeenCalledTimes(1);
	});

	it("supports a custom title and no retry button", () => {
		render(<ErrorState message="Server error" title="Oops" />);

		expect(screen.getByText("Oops")).toBeInTheDocument();
		expect(
			screen.queryByRole("button", { name: "Try again" }),
		).not.toBeInTheDocument();
	});
});
