import fs from 'node:fs';
import { chromium, defineConfig } from '@playwright/test';

function resolveChromeExecutable(): string | undefined {
  if (process.env.PLAYWRIGHT_CHROME_PATH) {
    return process.env.PLAYWRIGHT_CHROME_PATH;
  }
  const bundledPath = chromium.executablePath();
  if (fs.existsSync(bundledPath)) {
    return undefined;
  }
  const systemCandidates = [
    '/usr/bin/google-chrome-stable',
    '/usr/bin/google-chrome',
    '/usr/bin/chromium',
    '/usr/bin/chromium-browser'
  ];
  return systemCandidates.find((candidate) => fs.existsSync(candidate));
}

const PORT = Number(process.env.E2E_PORT) || 4173;
const BASE_URL = `http://127.0.0.1:${String(PORT)}`;
const executablePath = resolveChromeExecutable();

export default defineConfig({
  testDir: './e2e',
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [['github'], ['html', { open: 'never' }]] : 'list',
  use: {
    baseURL: BASE_URL,
    trace: 'on-first-retry',
    launchOptions: executablePath ? { executablePath } : undefined
  },
  projects: [
    {
      name: 'smoke',
      testMatch: /smoke\.spec\.ts/
    },
    {
      name: 'parity',
      testMatch: /parity\.spec\.ts/
    }
  ],
  webServer: {
    command: `PORT=${String(PORT)} node ./projects/server/server.js`,
    url: BASE_URL,
    reuseExistingServer: !process.env.CI,
    timeout: 30_000
  }
});
