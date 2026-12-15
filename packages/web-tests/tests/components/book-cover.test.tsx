import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { BookCover } from "@/components/book-cover";

describe("BookCover", () => {
	it("renders initials and decorative labels", () => {
		const { container } = render(<BookCover title="The Sandman" />);

		expect(screen.getByText("TS")).toBeInTheDocument();
		expect(screen.getByText("COMIC VAULT")).toBeInTheDocument();
		expect(screen.getByText("SECOND HAND")).toBeInTheDocument();
		expect(container.firstElementChild).toHaveAttribute("aria-hidden", "true");
	});

	it("falls back to the first character when no significant words exist", () => {
		render(<BookCover title="X" />);

		expect(screen.getByText("X")).toBeInTheDocument();
	});

	it("shows title and author in the large variant", () => {
		render(<BookCover author="Neil Gaiman" size="lg" title="The Sandman" />);

		expect(screen.getByText("The Sandman")).toBeInTheDocument();
		expect(screen.getByText("Neil Gaiman")).toBeInTheDocument();
	});

	it("omits title and author in the small variant", () => {
		render(<BookCover author="Neil Gaiman" size="sm" title="Saga" />);

		expect(screen.queryByText("Saga")).not.toBeInTheDocument();
		expect(screen.queryByText("Neil Gaiman")).not.toBeInTheDocument();
	});

	it("applies a deterministic gradient palette per title", () => {
		const { container, rerender } = render(<BookCover title="Saga" />);
		const firstStyle = container.firstElementChild?.getAttribute("style");

		expect(firstStyle).toContain("linear-gradient(145deg");

		rerender(<BookCover title="Saga" />);
		expect(container.firstElementChild?.getAttribute("style")).toBe(firstStyle);
	});
});
