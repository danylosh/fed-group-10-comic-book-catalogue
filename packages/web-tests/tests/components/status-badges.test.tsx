import { render, screen } from "@testing-library/react";
import { BookOpenText } from "lucide-react";
import { describe, expect, it } from "vitest";

import {
	ConditionBadge,
	IconBadge,
	MembershipBadge,
	OrderStatusBadge,
} from "@/components/status-badges";
import {
	CONDITION_STYLES,
	MEMBERSHIP_STYLES,
	ORDER_STATUS_STYLES,
} from "@/lib/constants";

describe("status badges", () => {
	it("renders the condition label and style", () => {
		render(<ConditionBadge condition="NEAR_MINT" />);

		const badge = screen.getByText("Near mint");
		expect(badge).toBeInTheDocument();
		expect(badge.className).toContain(CONDITION_STYLES.NEAR_MINT);
	});

	it("renders membership labels and only shows a dot for active memberships", () => {
		const { rerender } = render(<MembershipBadge membership="NONE" />);
		const noneBadge = screen.getByText("No membership");
		expect(noneBadge.querySelector("span")).toBeNull();
		expect(noneBadge.className).toContain(MEMBERSHIP_STYLES.NONE);

		rerender(<MembershipBadge membership="PREMIUM" />);
		const premiumBadge = screen.getByText("Premium");
		expect(premiumBadge.querySelector("span")).not.toBeNull();
		expect(premiumBadge.className).toContain(MEMBERSHIP_STYLES.PREMIUM);
	});

	it("renders order status labels with a dot and style", () => {
		render(<OrderStatusBadge status="PROCESSING" />);

		const badge = screen.getByText("Processing");
		expect(badge.querySelector("span")).not.toBeNull();
		expect(badge.className).toContain(ORDER_STATUS_STYLES.PROCESSING);
	});

	it("renders an icon badge", () => {
		const { container } = render(<IconBadge icon={BookOpenText} />);

		expect(container.querySelector("svg")).toBeInTheDocument();
	});
});
