import { test, expect } from '@playwright/test';

// Quick validation test for new route implementations
test.describe('🚀 Quick Route Implementation Validation', () => {
  
  test('should access services directory page', async ({ page }) => {
    // Try to navigate to services page
    try {
      await page.goto('http://localhost:3000/services', { timeout: 30000 });
      await page.waitForLoadState('networkidle', { timeout: 10000 });
      
      // Check if page loaded
      await expect(page.locator('h1')).toBeVisible({ timeout: 5000 });
      const heading = await page.locator('h1').textContent();
      
      console.log('✅ Services page loaded successfully');
      console.log('Page heading:', heading);
      
      // Take a screenshot for verification
      await page.screenshot({ path: 'services-validation.png', fullPage: true });
      
    } catch (error) {
      console.log('❌ Services page failed to load:', error);
      throw error;
    }
  });

  test('should access trader profile page', async ({ page }) => {
    try {
      await page.goto('http://localhost:3000/traders/profile', { timeout: 30000 });
      await page.waitForLoadState('networkidle', { timeout: 10000 });
      
      await expect(page.locator('h1')).toBeVisible({ timeout: 5000 });
      const heading = await page.locator('h1').textContent();
      
      console.log('✅ Trader profile page loaded successfully');
      console.log('Page heading:', heading);
      
      await page.screenshot({ path: 'trader-profile-validation.png', fullPage: true });
      
    } catch (error) {
      console.log('❌ Trader profile page failed to load:', error);
      throw error;
    }
  });

  test('should access homeowner job posting page', async ({ page }) => {
    try {
      await page.goto('http://localhost:3000/homeowners/post-job', { timeout: 30000 });
      await page.waitForLoadState('networkidle', { timeout: 10000 });
      
      await expect(page.locator('h1')).toBeVisible({ timeout: 5000 });
      const heading = await page.locator('h1').textContent();
      
      console.log('✅ Job posting page loaded successfully');
      console.log('Page heading:', heading);
      
      await page.screenshot({ path: 'job-posting-validation.png', fullPage: true });
      
    } catch (error) {
      console.log('❌ Job posting page failed to load:', error);
      throw error;
    }
  });

  test('should verify all new routes return 200 status', async ({ page }) => {
    const routes = [
      '/services',
      '/traders/profile', 
      '/traders/leads',
      '/traders/quotes',
      '/homeowners/post-job',
      '/insurance/advisor'
    ];

    for (const route of routes) {
      try {
        const response = await page.goto(`http://localhost:3000${route}`, { 
          timeout: 30000,
          waitUntil: 'domcontentloaded'
        });
        
        expect(response?.status()).toBe(200);
        console.log(`✅ ${route} - Status: ${response?.status()}`);
        
      } catch (error) {
        console.log(`❌ ${route} - Error: ${error}`);
        throw error;
      }
    }
  });
});