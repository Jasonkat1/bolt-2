import { defineConfig } from "@playwright/test";

// Tests live in the 'e2e' folder and run against the local dev server.
export default defineConfig({
  testDir: "./e2e",
  timeout: 60_000,
  fullyParallel: true,
  reporter: "line",
  use: {
    baseURL: "http://localhost:8080",
    // Sandbox environments sometimes lack a registry-installed Chromium;
    // point at a working one via env when needed.
    launchOptions: process.env["PLAYWRIGHT_CHROMIUM_EXECUTABLE"]
      ? { executablePath: process.env["PLAYWRIGHT_CHROMIUM_EXECUTABLE"] }
      : {},
  },
});
