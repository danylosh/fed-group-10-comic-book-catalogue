import { render, screen } from "@testing-library/react";
import { BookOpenText } from "lucide-react";
import { describe, expect, it } from "vitest";

import { StatCard } from "@/components/stat-card";

describe("StatCard", () => {
	it("renders label, value and hint", () => {
		render(
			<StatCard
				accent="emerald"
				hint="Price × copies on the shelf"
				icon={BookOpenText}
				label="Inventory value"
				value="$1,200.00"
			/>,
		);

		expect(screen.getByText("Inventory value")).toBeInTheDocument();
		expect(screen.getByText("$1,200.00")).toBeInTheDocument();
		expect(screen.getByText("Price × copies on the shelf")).toBeInTheDocument();
	});

	it("omits the hint when not provided and applies accent styles", () => {
		const { container } = render(
			<StatCard accent="rose" icon={BookOpenText} label="Orders" value="12" />,
		);

		expect(screen.getByText("Orders")).toBeInTheDocument();
		expect(screen.getByText("12")).toBeInTheDocument();
		expect(container.querySelector("svg")).toBeInTheDocument();
		expect(container.querySelector(".text-rose-700")).toBeInTheDocument();
	});
});
