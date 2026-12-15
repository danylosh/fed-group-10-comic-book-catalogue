import path from "node:path";
import { fileURLToPath } from "node:url";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vitest/config";

const packageRoot = path.dirname(fileURLToPath(import.meta.url));
const workspaceRoot = path.resolve(packageRoot, "../..");
const webRoot = path.resolve(workspaceRoot, "apps/web");

export default defineConfig({
	root: packageRoot,
	plugins: [react()],
	resolve: {
		alias: {
			"@": path.resolve(webRoot, "src"),
			"@comic-book-catalogue/ui": path.resolve(
				workspaceRoot,
				"packages/ui/src",
			),
		},
	},
	test: {
		environment: "jsdom",
		globals: true,
		setupFiles: ["./setup.ts"],
		include: ["tests/**/*.test.{ts,tsx}"],
		restoreMocks: true,
		clearMocks: true,
	},
});
