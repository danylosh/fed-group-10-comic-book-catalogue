import { describe, expect, it } from "vitest";

import {
	formatCurrency,
	formatDate,
	formatDateTime,
	getBookInitials,
	getErrorMessage,
	getInitials,
	pluralize,
} from "@/lib/format";

describe("format helpers", () => {
	it("formats USD currency with two decimals", () => {
		expect(formatCurrency(0)).toBe("$0.00");
		expect(formatCurrency(24.5)).toBe("$24.50");
		expect(formatCurrency(1234.567)).toBe("$1,234.57");
	});

	it("formats dates and date-times", () => {
		expect(formatDate("2024-06-15T12:00:00")).toBe("Jun 15, 2024");
		expect(formatDate(new Date(2024, 5, 15, 12))).toBe("Jun 15, 2024");
		expect(formatDateTime(new Date(2024, 5, 15, 14, 30))).toBe(
			"Jun 15, 2024, 2:30 PM",
		);
	});

	it("builds initials from up to two non-empty parts", () => {
		expect(getInitials("alice", "johnson")).toBe("AJ");
		expect(getInitials("  bob  ", "", "smith")).toBe("BS");
		expect(getInitials("ada", "lovelace", "byron")).toBe("AL");
		expect(getInitials()).toBe("");
	});

	it("builds book initials from significant words", () => {
		expect(getBookInitials("The Sandman Vol. 1")).toBe("TS");
		expect(getBookInitials("Saga")).toBe("S");
		expect(getBookInitials("X")).toBe("");
		expect(getBookInitials("A Game of Thrones")).toBe("GT");
	});

	it("pluralizes counts correctly", () => {
		expect(pluralize(0, "comic book")).toBe("0 comic books");
		expect(pluralize(1, "comic book")).toBe("1 comic book");
		expect(pluralize(2, "comic book")).toBe("2 comic books");
		expect(pluralize(3, "person", "people")).toBe("3 people");
	});

	it("extracts messages from errors", () => {
		expect(getErrorMessage(new Error("Request failed"))).toBe("Request failed");
		expect(getErrorMessage("not an error")).toBe(
			"Something went wrong. Please try again.",
		);
		expect(getErrorMessage(null)).toBe(
			"Something went wrong. Please try again.",
		);
	});
});
