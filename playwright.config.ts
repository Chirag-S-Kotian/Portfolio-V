import { defineConfig } from "@playwright/test";

const url = process.env.SITE_URL;
if (!url) throw new Error("SITE_URL is required, e.g. SITE_URL=http://localhost:3999");

export default defineConfig({
  testDir: "./e2e",
  use: {
    baseURL: url,
    launchOptions: process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : {},
  },
  // Run `npm run build` first: tests exercise the production server.
  webServer: { command: `npx next start -p ${new URL(url).port}`, url, reuseExistingServer: false },
});
