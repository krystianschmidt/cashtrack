import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: 'tests',
  forbidOnly: !!process.env.CI,
  timeout: 120_000,
  expect: { timeout: 10_000 },
  // On GitHub, the summary of the run shows what has failed
  reporter: [['list'], ['html', { open: 'never' }], [process.env.CI ? 'github' : 'null']],
  use: {
    ...devices['Pixel 7'],
    baseURL: process.env.BASE_URL ?? 'http://localhost:8080',
    channel: 'chrome', // the one that is installed anyway
    locale: 'en-US',
    contextOptions: { reducedMotion: 'reduce' }, // no animations to wait for
    actionTimeout: 10_000,
    trace: 'retain-on-failure',
  },
});
