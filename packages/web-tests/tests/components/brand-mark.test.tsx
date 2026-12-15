import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { BrandMark } from "@/components/brand-mark";

describe("BrandMark", () => {
	it("renders the brand name and subtitle by default", () => {
		render(<BrandMark />);

		expect(screen.getByText("ComicVault")).toBeInTheDocument();
		expect(screen.getByText("Inventory OS")).toBeInTheDocument();
	});

	it("hides the text in compact mode", () => {
		render(<BrandMark compact />);

		expect(screen.queryByText("ComicVault")).not.toBeInTheDocument();
		expect(screen.queryByText("Inventory OS")).not.toBeInTheDocument();
	});

	it("supports inverted styling", () => {
		render(<BrandMark inverted />);

		expect(screen.getByText("Inventory OS").className).toContain(
			"text-white/45",
		);
	});
});
