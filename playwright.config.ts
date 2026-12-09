import { defineConfig, devices } from '@playwright/test'

export default defineConfig({
  testDir: './tests',
  // App tests run separately: npm run test:e2e:app (playwright.app.config.ts)
  testIgnore: ['app/**'],
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  reporter: 'html',
  use: {
    baseURL: 'http://localhost:3000',
    trace: 'on-first-retry',
  },
  projects: [
    // Locally the installed Chrome (like playwright.app.config.ts); CI uses Playwright's own browser
    { name: 'chromium', use: { ...devices['Desktop Chrome'], channel: process.env.CI ? undefined : 'chrome' } },
    { name: 'Mobile Safari', use: { ...devices['iPhone 13'] } },
  ],
  webServer: {
    command: 'npm run dev',
    url: 'http://localhost:3000',
    reuseExistingServer: !process.env.CI,
  },
})
