import { test as base, expect, Page } from '@playwright/test';
import type { AppFixtures } from './fixtures/app.fixtures';

// Single, clean fixture extension. Export both test & expect so specs can import from here if needed.
const test = base.extend<AppFixtures>({
  authenticatedPage: async ({ page }, use) => {
    // Basic auth bootstrap (relies on test-mode API mocks).
    await page.goto('/auth/login');
    await page.fill('[data-testid="email"]', process.env.TEST_USER_EMAIL ?? 'test@example.com');
    await page.fill('[data-testid="password"]', process.env.TEST_USER_PASSWORD ?? 'Test123!');
    await page.click('[data-testid="login-button"]');
    // Accept either dashboard or root redirect depending on current implementation.
    await page.waitForURL(/(dashboard|\/)/, { timeout: 15000 });
    await use(page);
  }
});

export { test, expect };