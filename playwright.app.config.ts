import { defineConfig, devices } from '@playwright/test'

/**
 * PROJ-3: Tests of the Expo app, run in its web preview at phone size
 * (npm run test:e2e:app). Native-only parts (Apple/Google sheets, app links,
 * notch, store update gate) are checked on real phones instead.
 */
export default defineConfig({
  testDir: './tests/app',
  fullyParallel: false,
  workers: 1,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  reporter: [['list'], ['html', { open: 'never', outputFolder: 'playwright-report-app' }]],
  timeout: 90_000,
  use: {
    baseURL: 'http://localhost:8099',
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
  },
  projects: [
    {
      name: 'app-phone',
      use: { ...devices['Desktop Chrome'], channel: process.env.CI ? undefined : 'chrome', viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true },
    },
  ],
  webServer: {
    command: 'cd mobile && CI=1 npx expo start --web --port 8099',
    url: 'http://localhost:8099',
    reuseExistingServer: !process.env.CI,
    timeout: 300_000,
  },
})
