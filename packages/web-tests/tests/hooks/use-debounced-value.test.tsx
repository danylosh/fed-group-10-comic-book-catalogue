import { act, renderHook } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { useDebouncedValue } from "@/hooks/use-debounced-value";

describe("useDebouncedValue", () => {
	afterEach(() => {
		vi.useRealTimers();
	});

	it("returns the initial value immediately", () => {
		vi.useFakeTimers();
		const { result } = renderHook(() => useDebouncedValue("initial", 300));

		expect(result.current).toBe("initial");
	});

	it("updates only after the delay has elapsed", () => {
		vi.useFakeTimers();
		const { result, rerender } = renderHook(
			({ value }) => useDebouncedValue(value, 300),
			{ initialProps: { value: "a" } },
		);

		rerender({ value: "ab" });
		expect(result.current).toBe("a");

		act(() => {
			vi.advanceTimersByTime(299);
		});
		expect(result.current).toBe("a");

		act(() => {
			vi.advanceTimersByTime(1);
		});
		expect(result.current).toBe("ab");
	});

	it("resets the timer when the value changes rapidly", () => {
		vi.useFakeTimers();
		const { result, rerender } = renderHook(
			({ value }) => useDebouncedValue(value, 300),
			{ initialProps: { value: "a" } },
		);

		rerender({ value: "ab" });
		act(() => {
			vi.advanceTimersByTime(200);
		});
		rerender({ value: "abc" });
		act(() => {
			vi.advanceTimersByTime(200);
		});
		expect(result.current).toBe("a");

		act(() => {
			vi.advanceTimersByTime(100);
		});
		expect(result.current).toBe("abc");
	});

	it("supports a custom delay", () => {
		vi.useFakeTimers();
		const { result, rerender } = renderHook(
			({ value }) => useDebouncedValue(value, 50),
			{ initialProps: { value: 1 } },
		);

		rerender({ value: 2 });
		act(() => {
			vi.advanceTimersByTime(50);
		});
		expect(result.current).toBe(2);
	});
});
