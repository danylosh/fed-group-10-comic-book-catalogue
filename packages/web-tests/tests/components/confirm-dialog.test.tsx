import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { ConfirmDialog } from "@/components/confirm-dialog";

describe("ConfirmDialog", () => {
	it("renders the title, description and labels when open", () => {
		render(
			<ConfirmDialog
				description="This cannot be undone."
				onConfirm={vi.fn()}
				onOpenChange={vi.fn()}
				open
				title="Remove comic book"
			/>,
		);

		expect(screen.getByText("Remove comic book")).toBeInTheDocument();
		expect(screen.getByText("This cannot be undone.")).toBeInTheDocument();
		expect(screen.getByRole("button", { name: "Cancel" })).toBeInTheDocument();
		expect(screen.getByRole("button", { name: "Confirm" })).toBeInTheDocument();
	});

	it("calls onConfirm and onOpenChange from the buttons", () => {
		const onConfirm = vi.fn();
		const onOpenChange = vi.fn();

		render(
			<ConfirmDialog
				description="Remove it?"
				onConfirm={onConfirm}
				onOpenChange={onOpenChange}
				open
				title="Remove"
			/>,
		);

		fireEvent.click(screen.getByRole("button", { name: "Confirm" }));
		expect(onConfirm).toHaveBeenCalledTimes(1);

		fireEvent.click(screen.getByRole("button", { name: "Cancel" }));
		expect(onOpenChange).toHaveBeenCalledWith(false);
	});

	it("shows custom labels and disables buttons while pending", () => {
		render(
			<ConfirmDialog
				cancelLabel="Keep it"
				confirmLabel="Delete forever"
				description="Delete it?"
				isPending
				onConfirm={vi.fn()}
				onOpenChange={vi.fn()}
				open
				title="Delete"
			/>,
		);

		expect(screen.getByRole("button", { name: "Keep it" })).toBeDisabled();
		expect(
			screen.getByRole("button", { name: "Delete forever" }),
		).toBeDisabled();
		expect(document.querySelector(".animate-spin")).toBeInTheDocument();
	});

	it("does not render content when closed", () => {
		render(
			<ConfirmDialog
				description="Hidden"
				onConfirm={vi.fn()}
				onOpenChange={vi.fn()}
				open={false}
				title="Hidden title"
			/>,
		);

		expect(screen.queryByText("Hidden title")).not.toBeInTheDocument();
	});
});
