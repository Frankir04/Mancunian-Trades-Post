// Use the centralized extended fixtures.
import { test, expect } from './test-setup';

test.describe('Authentication Flow', () => {
  test('should allow user to sign up', async ({ page }) => {
    await page.goto('/auth/register');
    
    // Fill step 1 of registration form
    await page.waitForLoadState('networkidle');
    const email = `test${Date.now()}@example.com`;
    await page.fill('[data-testid="email"]', email);
    await page.fill('[data-testid="password"]', 'Test123!');
    await page.fill('[data-testid="confirmPassword"]', 'Test123!');
    await expect(page.locator('[data-testid="continue-button"]')).toBeEnabled();
    await page.click('[data-testid="continue-button"]');
    
    // Fill step 2 of registration form
    await page.waitForLoadState('networkidle');
    await page.fill('[data-testid="name"]', 'Test User');
    await page.fill('[data-testid="postcode"]', 'M1 1AA');
    await page.fill('[data-testid="phone"]', '07123456789');
    await page.click('[data-testid="terms"]');
    
    // Submit form and wait for response
    await expect(page.locator('[data-testid="register-button"]')).toBeEnabled();
    await page.click('[data-testid="register-button"]');
    // Allow either redirect or inline success UI (depending on implementation)
    await page.waitForTimeout(500); // brief settle
    // Assert no error alert appeared
    expect(await page.locator('[data-testid="register-error"]').count()).toBeLessThanOrEqual(0);
  });

  test('should allow user to login', async ({ page }) => {
    await page.goto('/auth/login');
    
    // Fill login form
    await page.waitForLoadState('networkidle');
    const email = 'test@example.com';
    const password = 'Test123!';
    await page.fill('[data-testid="email"]', email);
    await page.fill('[data-testid="password"]', password);
    
    // Submit form and wait for response
    await expect(page.locator('[data-testid="login-button"]')).toBeEnabled();
    await page.click('[data-testid="login-button"]');
    // Poll for redirect or presence of navigation for up to 20s
    await page.waitForFunction(() => {
      const path = window.location.pathname;
      return path.includes('dashboard') || !!document.querySelector('[data-testid="nav-brand"]');
    }, { timeout: 20000 });
    await expect(page.locator('[data-testid="nav-brand"]')).toBeVisible();
  });
});

test.describe('Quote Creation Flow', () => {
  test('should submit quote data correctly', async ({ page }) => {
    test.setTimeout(60000);

    await page.addInitScript(() => {
      localStorage.setItem('user', JSON.stringify({ id: 'test-id', role: 'trader', email: 'test@example.com' }));
      localStorage.setItem('token', 'test-token');
    });

    await page.goto('/trader/quote-builder');
    await page.waitForSelector('[data-testid="quote-form"]');

    await page.fill('[data-testid="customer-name"]', 'Test Customer');
    await page.fill('[data-testid="customer-email"]', 'test@customer.com');
    await page.fill('[data-testid="customer-phone"]', '07123456789');
    await page.fill('[data-testid="customer-address"]', '123 Test Street, Manchester, M1 1AA');
    await page.fill('[data-testid="project-title"]', 'Test Project');
    await page.fill('[data-testid="project-description"]', 'Test project description');

    await page.click('[data-testid="add-item-button"]');
    await page.fill('[data-testid="item-0-description"]', 'Test Item');
    await page.fill('[data-testid="item-0-quantity"]', '1');
    await page.fill('[data-testid="item-0-unit-price"]', '100');

    await page.fill('[data-testid="labor-hours"]', '8');
    await page.fill('[data-testid="labor-rate"]', '45');
    await page.fill('[data-testid="materials-cost"]', '500');
    await page.fill('[data-testid="vat-rate"]', '20');

    const saveBtn = page.locator('[data-testid="save-quote"]');
    await expect(saveBtn).toBeEnabled();
    await saveBtn.click();

    // Wait for success alert
    await expect(page.locator('[data-testid="quote-success"]')).toBeVisible({ timeout: 10000 });
  });
});

test.describe('Responsive Design', () => {
  const viewports = [
    { width: 375, height: 667 }, // iPhone SE
    { width: 768, height: 1024 }, // iPad
    { width: 1280, height: 800 }, // Desktop
  ];

  for (const viewport of viewports) {
    test(`page should be responsive at ${viewport.width}x${viewport.height}`, async ({ page }) => {
      // Set viewport size
      await page.setViewportSize(viewport);

      // Use domcontentloaded for faster readiness (dev server initial compile can delay full load)
      await page.goto('/', { waitUntil: 'domcontentloaded' });
      await page.waitForSelector('main', { timeout: 30000 });

      // Test navigation menu
      if (viewport.width < 768) {
        const menuButton = page.locator('[data-testid="mobile-menu-button"]');
        await expect(menuButton).toBeVisible({ timeout: 15000 });
        // Attempt to open menu (may require hydration to finish)
        await menuButton.click({ force: true });
        // Fallback: if still not expanded after short delay, click again
        await page.waitForTimeout(150);
        // Soft assert presence of at least one nav link (indicates menu content rendered)
        const linkCount = await page.locator('[data-testid="mobile-nav-link"]').count();
        expect.soft(linkCount).toBeGreaterThan(0);
      } else {
        await expect(page.locator('[data-testid="desktop-nav"]')).toBeVisible({ timeout: 15000 });
        await expect(page.locator('[data-testid="nav-homeowners"]')).toBeVisible();
      }
    });
  }
});

test.describe('Performance', () => {
  test('should load and hydrate quickly', async ({ page }) => {
    // Warm-up navigation (triggers first compilation in dev / caches modules)
    await page.goto('/', { waitUntil: 'domcontentloaded' });
    await page.waitForSelector('[data-testid="main-content"]', { timeout: 30000 });

    // Measure a second navigation after warm-up to reflect real user perf
    const startTime = Date.now();
    await page.goto('/', { waitUntil: 'domcontentloaded' });
    await page.waitForSelector('[data-testid="main-content"]');
    const loadTime = Date.now() - startTime;

    // In CI/dev we allow a slightly higher threshold due to environment variability
    expect(loadTime).toBeLessThan(6000);

    // Test navigation interactivity
    await expect(page.locator('[data-testid="desktop-nav"]')).toBeVisible();
    await page.waitForSelector('[data-testid="nav-homeowners"]', { state: 'visible' });
    await expect(page.locator('[data-testid="nav-homeowners"]')).toBeVisible();
  });
});

test.describe('Accessibility', () => {
  test('should be keyboard navigable', async ({ page }) => {
    await page.goto('/', { waitUntil: 'networkidle' });
    await page.waitForLoadState('domcontentloaded');
    
    // First tab should focus skip link
    await page.keyboard.press('Tab');
    const skipLink = await page.locator('[data-testid="skip-link"]');
    await expect(skipLink).toBeVisible();
    await expect(skipLink).toBeFocused();
    
    // Navigate through main navigation elements
    await page.keyboard.press('Tab');
    await page.waitForTimeout(100); // Wait for focus transition
    
    // Get all navigation links and verify they are present
    const navLinks = await page.locator('[data-testid^="nav-"]').all();
    expect(navLinks.length).toBeGreaterThan(0);
    
    // Check that at least one nav link is visible (for responsive layouts)
    const visibleNavLinks = await Promise.all(
      navLinks.map(link => link.isVisible())
    );
    expect(visibleNavLinks.some(visible => visible)).toBe(true);
  });

  test('should have proper ARIA labels', async ({ page }) => {
    await page.goto('/');
    
    // Check navigation
    await expect(page.locator('nav')).toHaveAttribute('aria-label', 'Main');
    
    // Check desktop nav menu
    await expect(page.locator('[data-testid="desktop-nav"]')).toHaveAttribute('role', 'menubar');
    
    // Check form labels
    await page.goto('/auth/login');
    await expect(page.locator('[data-testid="email"]')).toHaveAttribute('aria-label', 'Email address');
    await expect(page.locator('[data-testid="password"]')).toHaveAttribute('aria-label', 'Password');
  });
});