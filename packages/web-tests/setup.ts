import "@testing-library/jest-dom/vitest";
import { cleanup } from "@testing-library/react";
import { afterEach, vi } from "vitest";

vi.mock("varlock/env", () => {
	return {
		ENV: {
			NODE_ENV: "test",
			VITE_SERVER_URL: "http://localhost:3002",
		},
	};
});

afterEach(() => {
	cleanup();
});
