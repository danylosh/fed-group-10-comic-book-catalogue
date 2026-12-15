import { afterEach, describe, expect, it, vi } from "vitest";

import { getServerUrl } from "@/lib/server-url";

const mutableEnv = (await import("varlock/env")).ENV as unknown as {
	VITE_SERVER_URL: string;
};

describe("getServerUrl", () => {
	afterEach(() => {
		mutableEnv.VITE_SERVER_URL = "http://localhost:3002";
		vi.unstubAllGlobals();
		delete process.env.SERVER_URL;
	});

	it("returns the configured client URL", () => {
		expect(getServerUrl()).toBe("http://localhost:3002");
	});

	it("strips a trailing slash", () => {
		mutableEnv.VITE_SERVER_URL = "https://api.example.com/";

		expect(getServerUrl()).toBe("https://api.example.com");
	});

	it("uses SERVER_URL during server-side rendering", () => {
		vi.stubGlobal("window", undefined);
		process.env.SERVER_URL = "https://internal.api/";

		expect(getServerUrl()).toBe("https://internal.api");
	});
});
