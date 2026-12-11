import { defineConfig } from "@playwright/test";
const port = 3100;
// PLAYWRIGHT_CHANNEL (par exemple "msedge" ou "chrome") permet d'utiliser un navigateur déjà installé.
// En CI : pnpm exec playwright install --with-deps chromium.
const channel = process.env.PLAYWRIGHT_CHANNEL || undefined;
export default defineConfig({
  testDir: "tests/e2e",
  outputDir: "node_modules/.playwright",
  reporter: "list",
  use: { baseURL: `http://localhost:${port}`, channel },
  projects: [
    { name: "mobile-360", use: { viewport: { width: 360, height: 740 } } },
    { name: "bureau-1440", use: { viewport: { width: 1440, height: 900 } } }
  ],
  webServer: {
    command: `pnpm exec next start --port ${port}`,
    url: `http://localhost:${port}`,
    reuseExistingServer: false,
    timeout: 60_000
  }
});
