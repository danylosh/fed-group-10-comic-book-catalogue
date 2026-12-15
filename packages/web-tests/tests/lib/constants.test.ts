import { describe, expect, it } from "vitest";

import {
	BOOK_CONDITION_LABELS,
	BOOK_CONDITIONS,
	CONDITION_STYLES,
	MEMBERSHIP_LABELS,
	MEMBERSHIP_STYLES,
	MEMBERSHIPS,
	ORDER_STATUS_LABELS,
	ORDER_STATUS_STYLES,
	ORDER_STATUSES,
	PAGE_SIZE,
} from "@/lib/constants";

describe("constants", () => {
	it("defines labels for every condition", () => {
		expect(BOOK_CONDITIONS.map((item) => item.value)).toEqual([
			"MINT",
			"NEAR_MINT",
			"VERY_FINE",
			"FINE",
			"VERY_GOOD",
			"GOOD",
			"FAIR",
			"POOR",
		]);
		for (const condition of BOOK_CONDITIONS) {
			expect(BOOK_CONDITION_LABELS[condition.value]).toBe(condition.label);
			expect(CONDITION_STYLES[condition.value]).toBeTruthy();
		}
	});

	it("defines labels and styles for every membership", () => {
		for (const membership of MEMBERSHIPS) {
			expect(MEMBERSHIP_LABELS[membership.value]).toBe(membership.label);
			expect(MEMBERSHIP_STYLES[membership.value]).toBeTruthy();
		}
	});

	it("defines labels and styles for every order status", () => {
		for (const status of ORDER_STATUSES) {
			expect(ORDER_STATUS_LABELS[status.value]).toBe(status.label);
			expect(ORDER_STATUS_STYLES[status.value]).toBeTruthy();
		}
	});

	it("uses a page size of 10", () => {
		expect(PAGE_SIZE).toBe(10);
	});
});
