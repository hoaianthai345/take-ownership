import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: '.',
  fullyParallel: false,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: 1,
  reporter: 'list',

  use: {
    baseURL: 'http://localhost:5174',
    trace: 'on-first-retry',
    // Reduce motion to avoid animation flakiness
    reducedMotion: 'reduce',
  },

  projects: [
    {
      name: 'chromium',
      use: {
        ...devices['Desktop Chrome'],
        // Use installed Chrome
        channel: 'chrome',
      },
    },
  ],

  // Global setup to reset e2e database
  globalSetup: './global-setup.ts',

  // Start backend and frontend before tests
  webServer: [
    {
      command: 'uvicorn backend.app.main:app --host 0.0.0.0 --port 8001',
      port: 8001,
      reuseExistingServer: false,
      env: {
        TO_DB_PATH: 'data/e2e.db',
      },
    },
    {
      command: 'npm run dev --workspace=frontend -- --port 5174',
      port: 5174,
      reuseExistingServer: false,
      env: {
        VITE_API_PROXY: 'http://localhost:8001',
      },
    },
  ],
});
