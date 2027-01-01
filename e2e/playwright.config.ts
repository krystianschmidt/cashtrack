import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: 'tests',
  forbidOnly: !!process.env.CI,
  timeout: 120_000,
  expect: { timeout: 10_000 },
  reporter: [['list'], ['html', { open: 'never' }]],
  use: {
    ...devices['Pixel 7'],
    baseURL: process.env.BASE_URL ?? 'http://localhost:8080',
    channel: 'chrome', // the one that is installed anyway
    locale: 'en-US',
    actionTimeout: 10_000,
    trace: 'retain-on-failure',
  },
});
