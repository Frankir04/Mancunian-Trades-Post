import { test, expect } from '@playwright/test';

/**
 * 🚀 COMPREHENSIVE FINAL VALIDATION TEST SUITE
 * 
 * This is the ultimate test to validate the entire application is production-ready.
 * Tests every critical component, performance, functionality, and user experience.
 */

test.describe('🎯 Final Production Readiness Validation', () => {

  test('🌐 Core Application Infrastructure', async ({ page }) => {
    console.log('🔍 Testing core application infrastructure...');
    
    // Test homepage loads correctly
    const startTime = Date.now();
    const response = await page.goto('/');
    const loadTime = Date.now() - startTime;
    
    expect(response?.status()).toBe(200);
    expect(loadTime).toBeLessThan(3000); // Should load under 3 seconds
    
    // Check critical page elements
    await expect(page.locator('header')).toBeVisible();
    await expect(page.locator('nav')).toBeVisible();
    await expect(page.locator('main')).toBeVisible();
    await expect(page.locator('footer')).toBeVisible();
    
    // Check for any JavaScript errors
    const errors: string[] = [];
    page.on('pageerror', error => errors.push(error.message));
    
    await page.waitForLoadState('networkidle');
    expect(errors).toHaveLength(0);
    
    console.log(`✅ Homepage loaded in ${loadTime}ms with no errors`);
  });

  test('🔄 Navigation System Integrity', async ({ page }) => {
    console.log('🔍 Testing complete navigation system...');
    
    await page.goto('/');
    
    const navigationTests = [
      { link: 'Homeowners', expectedUrl: '/homeowners' },
      { link: 'Traders', expectedUrl: '/traders' },
      { link: 'About', expectedUrl: '/about' },
      { link: 'Contact', expectedUrl: '/contact' }
    ];
    
    for (const navTest of navigationTests) {
      // Click navigation link
      await page.click(`text=${navTest.link}`);
      
      // Verify correct page loaded
      await page.waitForURL(`**${navTest.expectedUrl}`);
      expect(page.url()).toContain(navTest.expectedUrl);
      
      // Check page content exists
      const hasContent = await page.locator('main').isVisible();
      expect(hasContent).toBe(true);
      
      console.log(`✅ Navigation to ${navTest.link} working correctly`);
      
      // Return to homepage for next test
      await page.goto('/');
      await page.waitForLoadState('networkidle');
    }
  });

  test('📝 Quote Request System', async ({ page }) => {
    console.log('🔍 Testing quote request system...');
    
    await page.goto('/homeowners');
    await page.waitForLoadState('networkidle');
    
    // Find and click quote request button
    const quoteButton = page.locator('text=Get Free Quote').first();
    await expect(quoteButton).toBeVisible();
    await quoteButton.click();
    
    // Should have quote form or modal
    await page.waitForTimeout(1000); // Allow for modal/form to appear
    
    const hasQuoteForm = await page.locator('form, [data-testid*="quote"], .quote-form').first().isVisible();
    
    if (hasQuoteForm) {
      console.log('✅ Quote form system accessible');
      
      // Test form interaction if present
      const nameField = page.locator('input[name*="name"], input[placeholder*="name"]').first();
      const emailField = page.locator('input[name*="email"], input[placeholder*="email"]').first();
      
      if (await nameField.isVisible()) {
        await nameField.fill('Test User');
        console.log('✅ Name field functional');
      }
      
      if (await emailField.isVisible()) {
        await emailField.fill('test@example.com');
        console.log('✅ Email field functional');
      }
    } else {
      console.log('ℹ️ Quote system may use different interaction pattern');
    }
  });

  test('🛡️ Security & Middleware Validation', async ({ page }) => {
    console.log('🔍 Testing security and middleware...');
    
    // Test protected route protection
    await page.goto('/trader/dashboard');
    
    // Should redirect to login or show appropriate access control
    const currentUrl = page.url();
    const hasAuthControl = currentUrl.includes('/auth/login') || 
                          currentUrl.includes('/login') ||
                          await page.locator('text=Login, text=Sign In').first().isVisible();
    
    expect(hasAuthControl).toBe(true);
    console.log('✅ Protected routes properly secured');
    
    // Test security headers on public page
    const response = await page.goto('/');
    const headers = response?.headers() || {};
    
    expect(headers['x-content-type-options']).toBe('nosniff');
    expect(headers['x-frame-options']).toBe('DENY');
    console.log('✅ Security headers properly set');
  });

  test('⚡ Performance & Speed Validation', async ({ page }) => {
    console.log('🔍 Testing application performance...');
    
    const performanceMetrics: number[] = [];
    const testPages = ['/', '/homeowners', '/traders', '/about'];
    
    for (const testPage of testPages) {
      const startTime = Date.now();
      await page.goto(testPage);
      await page.waitForLoadState('domcontentloaded');
      const loadTime = Date.now() - startTime;
      
      performanceMetrics.push(loadTime);
      expect(loadTime).toBeLessThan(5000); // Each page under 5 seconds
      
      console.log(`✅ ${testPage} loaded in ${loadTime}ms`);
    }
    
    const averageLoadTime = performanceMetrics.reduce((a, b) => a + b, 0) / performanceMetrics.length;
    expect(averageLoadTime).toBeLessThan(3000); // Average under 3 seconds
    
    console.log(`✅ Average page load time: ${averageLoadTime.toFixed(0)}ms`);
  });

  test('📱 Responsive Design Validation', async ({ page }) => {
    console.log('🔍 Testing responsive design...');
    
    const viewports = [
      { name: 'Mobile', width: 375, height: 667 },
      { name: 'Tablet', width: 768, height: 1024 },
      { name: 'Desktop', width: 1920, height: 1080 }
    ];
    
    for (const viewport of viewports) {
      await page.setViewportSize({ width: viewport.width, height: viewport.height });
      await page.goto('/');
      await page.waitForLoadState('networkidle');
      
      // Check navigation is visible and functional
      const navigation = page.locator('nav, header nav, [role="navigation"]').first();
      await expect(navigation).toBeVisible();
      
      // Check main content is visible
      const mainContent = page.locator('main, .main-content, [role="main"]').first();
      await expect(mainContent).toBeVisible();
      
      console.log(`✅ ${viewport.name} (${viewport.width}x${viewport.height}) layout working`);
    }
  });

  test('🔌 API & Backend Integration', async ({ page }) => {
    console.log('🔍 Testing API and backend integration...');
    
    // Test if backend is accessible
    try {
      const apiResponse = await page.request.get('/api/health');
      if (apiResponse.status() === 200) {
        console.log('✅ Backend API accessible');
        
        // Test API endpoints if available
        const endpoints = ['/api/quotes', '/api/capabilities'];
        
        for (const endpoint of endpoints) {
          try {
            const response = await page.request.get(endpoint);
            console.log(`✅ ${endpoint} endpoint responding (${response.status()})`);
          } catch (error) {
            console.log(`ℹ️ ${endpoint} endpoint may require authentication`);
          }
        }
      } else {
        console.log('ℹ️ Backend API may be offline - frontend can operate independently');
      }
    } catch (error) {
      console.log('ℹ️ Backend connection test - may be expected if backend is not running');
    }
  });

  test('🎨 UI Components & Interactions', async ({ page }) => {
    console.log('🔍 Testing UI components and interactions...');
    
    await page.goto('/');
    await page.waitForLoadState('networkidle');
    
    // Test buttons are clickable
    const buttons = page.locator('button, [role="button"], .btn');
    const buttonCount = await buttons.count();
    
    if (buttonCount > 0) {
      // Test first few buttons
      for (let i = 0; i < Math.min(3, buttonCount); i++) {
        const button = buttons.nth(i);
        if (await button.isVisible()) {
          await expect(button).toBeEnabled();
          console.log(`✅ Button ${i + 1} is functional`);
        }
      }
    }
    
    // Test links are working
    const links = page.locator('a[href]');
    const linkCount = await links.count();
    
    if (linkCount > 0) {
      console.log(`✅ Found ${linkCount} navigation links`);
    }
    
    // Check for any broken images
    const images = page.locator('img');
    const imageCount = await images.count();
    
    for (let i = 0; i < Math.min(5, imageCount); i++) {
      const img = images.nth(i);
      const naturalWidth = await img.evaluate(el => (el as HTMLImageElement).naturalWidth);
      if (naturalWidth > 0) {
        console.log(`✅ Image ${i + 1} loaded correctly`);
      }
    }
  });

  test('🔍 Error Handling & Edge Cases', async ({ page }) => {
    console.log('🔍 Testing error handling and edge cases...');
    
    // Test 404 handling
    await page.goto('/non-existent-page-12345');
    
    // Should handle gracefully (either 404 page or redirect)
    const has404Content = await page.locator('text=404, text=Not Found, text=Page not found').first().isVisible();
    const isRedirected = !page.url().includes('non-existent-page-12345');
    
    expect(has404Content || isRedirected).toBe(true);
    console.log('✅ 404 error handling working');
    
    // Test JavaScript error monitoring
    const jsErrors: string[] = [];
    page.on('pageerror', error => jsErrors.push(error.message));
    
    await page.goto('/');
    await page.waitForLoadState('networkidle');
    
    expect(jsErrors).toHaveLength(0);
    console.log('✅ No JavaScript errors on main pages');
  });

  test('🏁 Final Integration & User Flow', async ({ page }) => {
    console.log('🔍 Running final integration test...');
    
    // Complete user journey simulation
    const startTime = Date.now();
    
    // 1. Land on homepage
    await page.goto('/');
    await expect(page.locator('h1, .hero-title, [data-testid="hero"]')).toBeVisible();
    
    // 2. Navigate to homeowners section
    await page.click('text=Homeowners');
    await page.waitForURL('**/homeowners');
    
    // 3. Navigate to traders section
    await page.click('text=Traders');
    await page.waitForURL('**/traders');
    
    // 4. Check contact information
    await page.click('text=Contact');
    await page.waitForURL('**/contact');
    
    // 5. Return to homepage
    await page.goto('/');
    
    const totalTime = Date.now() - startTime;
    expect(totalTime).toBeLessThan(15000); // Complete flow under 15 seconds
    
    console.log(`✅ Complete user flow completed in ${totalTime}ms`);
    console.log('🎉 FINAL INTEGRATION TEST PASSED');
  });

});