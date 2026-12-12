import { defineConfig } from '@playwright/test';

const directUrl = process.env.COSMIC_TEST_URL;
const basePath = (process.env.GITHUB_PAGES_BASE || '').replace(/\/$/, '');
const baseURL = directUrl || `http://127.0.0.1:4322${basePath}/`;

export default defineConfig({
  testDir: './tests',
  timeout: 50000,
  expect: { timeout: 14000 },
  workers: 1,
  use: {
    baseURL,
    browserName: 'chromium',
    viewport: { width: 1440, height: 900 },
    trace: 'retain-on-failure',
    launchOptions: {
      executablePath: process.env.COSMIC_BROWSER,
      args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'],
    },
  },
  webServer: directUrl ? undefined : {
    command: 'pnpm preview --host 127.0.0.1 --port 4322',
    url: baseURL,
    reuseExistingServer: !process.env.CI,
  },
});
