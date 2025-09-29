import { defineConfig, devices } from '@playwright/test';

const isCI = Boolean(process.env.CI);

export default defineConfig({
  testDir: './e2e',
  timeout: 60000,
  fullyParallel: true,
  forbidOnly: isCI,
  retries: isCI ? 2 : 2,
  workers: isCI ? 1 : 1,
  reporter: [['html', { open: 'on-failure' }]],
  
  expect: {
    timeout: 15000,
  },

  use: {
    baseURL: 'http://localhost:3030',
    trace: 'on-first-retry',
    video: 'on-first-retry',
  },

  projects: [
    {
      name: 'chromium',
      use: { 
        ...devices['Desktop Chrome'],
        viewport: { width: 1280, height: 800 },
      },
    },
  ],

  // Let Playwright manage its own server
  webServer: {
    command: 'npx next dev -p 3030',
    port: 3030,
    timeout: 120000,
    reuseExistingServer: !isCI,
  },
});