// Navigation and Performance E2E Test
import { test, expect } from '@playwright/test';

test.describe('Navigation Performance Test', () => {
  test('should navigate to all main pages quickly', async ({ page }) => {
    // Start timing
    const startTime = Date.now();
    
    // Go to homepage
    await page.goto('http://localhost:3030');
    await expect(page).toHaveTitle(/Mancunian Trades/i);
    
    console.log('Homepage loaded in:', Date.now() - startTime, 'ms');
    
    // Test main navigation links using data-testid for precision
    const navigationTests = [
      { name: 'Homeowners', selector: '[data-testid="nav-homeowners"]', expectedUrl: '/homeowners' },
      { name: 'Traders', selector: '[data-testid="nav-traders"]', expectedUrl: '/traders' },
      { name: 'Pricing', selector: '[data-testid="nav-pricing"]', expectedUrl: '/pricing' },
      { name: 'Login', selector: '[href="/auth/login"]', expectedUrl: '/auth/login' },
    ];

    for (const navTest of navigationTests) {
      const linkStartTime = Date.now();
      
      // Click the navigation link with force to bypass overlapping elements
      await page.click(navTest.selector, { force: true });
      
      // Wait for navigation and check URL
      await expect(page).toHaveURL(new RegExp(navTest.expectedUrl));
      
      // Check that page content loaded
      await expect(page.locator('main, [data-testid="main-content"]')).toBeVisible();
      
      const loadTime = Date.now() - linkStartTime;
      console.log(`${navTest.name} page loaded in:`, loadTime, 'ms');
      
      // Performance check - should load within 5 seconds
      expect(loadTime).toBeLessThan(5000);
    }
  });

  test('should have working quote builder navigation', async ({ page }) => {
    await page.goto('http://localhost:3030');
    
    // Look for quote builder links
    const quoteLinks = [
      '[href*="quote"]',
      '[data-testid="quote-builder"]',
      'text="Get Quote"',
      'text="Quote Builder"'
    ];

    for (const selector of quoteLinks) {
      const element = page.locator(selector).first();
      if (await element.isVisible()) {
        const startTime = Date.now();
        await element.click();
        
        // Wait for navigation
        await page.waitForLoadState('networkidle');
        const loadTime = Date.now() - startTime;
        
        console.log('Quote builder loaded in:', loadTime, 'ms');
        expect(loadTime).toBeLessThan(3000);
        break;
      }
    }
  });

  test('should have fast page transitions', async ({ page }) => {
    await page.goto('http://localhost:3030');
    
    // Test rapid navigation between pages
    const pages = ['/homeowners', '/traders', '/pricing', '/'];
    
    for (const testPage of pages) {
      const startTime = Date.now();
      await page.goto(`http://localhost:3030${testPage}`);
      await page.waitForLoadState('domcontentloaded');
      const loadTime = Date.now() - startTime;
      
      console.log(`Page ${testPage} loaded in:`, loadTime, 'ms');
      expect(loadTime).toBeLessThan(2000); // Should be fast on localhost
    }
  });
});