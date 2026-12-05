import { defineConfig } from "@playwright/test";

// The e2e test starts its own backend on its own database, so it never touches your data.
const API = 8100;
const WEB = 5199;

export default defineConfig({
  testDir: "e2e",
  timeout: 60_000,
  use: { baseURL: `http://127.0.0.1:${WEB}`, channel: "chrome", headless: true },
  webServer: [
    {
      command: `uv run python -m backend.seed && uv run uvicorn backend.app.main:app --port ${API}`,
      url: `http://127.0.0.1:${API}/api/meta`,
      env: { SHOP_DB: "data/e2e.db" },
      reuseExistingServer: false,
      timeout: 120_000,
    },
    {
      command: `npm run dev -w frontend -- --host 127.0.0.1 --bypass-lock`,
      url: `http://127.0.0.1:${WEB}`,
      env: { API_TARGET: `http://127.0.0.1:${API}`, WEB_PORT: String(WEB) },
      reuseExistingServer: false,
      timeout: 120_000,
    },
  ],
});
