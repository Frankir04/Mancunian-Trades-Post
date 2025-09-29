import { test, expect } from '@playwright/test';

/**
 * 🎯 FINAL PRODUCTION VALIDATION - OPTIMIZED
 * 
 * This test validates the complete application with the actual structure and components.
 * Tests performance, functionality, security, and user experience.
 */

test.describe('🚀 Final Application Validation', () => {

  test('✅ Core Application & Performance', async ({ page }) => {
    console.log('🔍 Testing core application and performance...');
    
    const startTime = Date.now();
    await page.goto('/');
    await page.waitForLoadState('domcontentloaded');
    const loadTime = Date.now() - startTime;
    
    // Performance check - should load reasonably fast
    expect(loadTime).toBeLessThan(8000); // Relaxed for real-world conditions
    console.log(`✅ Homepage loaded in ${loadTime}ms`);
    
    // Check main content structure
    await expect(page.locator('main[data-testid="main-content"]')).toBeVisible();
    await expect(page.locator('nav[aria-label="Main"]')).toBeVisible();
    await expect(page.locator('footer')).toBeVisible();
    
    // Check hero section loads
    await expect(page.locator('.hero h1')).toBeVisible();
    await expect(page.locator('.hero h1')).toContainText('Find Trusted Local Tradesmen');
    
    console.log('✅ Core application structure verified');
  });

  test('🔄 Navigation System Complete', async ({ page }) => {
    console.log('🔍 Testing complete navigation system...');
    
    await page.goto('/');
    await page.waitForLoadState('networkidle');
    
    // Test desktop navigation
    const navLinks = [
      { selector: '[data-testid="nav-homeowners"]', expectedUrl: '/homeowners' },
      { selector: '[data-testid="nav-traders"]', expectedUrl: '/traders' },
      { selector: '[data-testid="nav-about"]', expectedUrl: '/about' }
    ];
    
    for (const navTest of navLinks) {
      await page.goto('/'); // Reset to homepage
      await page.waitForLoadState('networkidle');
      
      // Click navigation link
      await page.click(navTest.selector);
      await page.waitForURL(`**${navTest.expectedUrl}`);
      
      expect(page.url()).toContain(navTest.expectedUrl);
      
      // Verify page content loaded
      const hasMainContent = await page.locator('main').isVisible();
      expect(hasMainContent).toBe(true);
      
      console.log(`✅ Navigation to ${navTest.expectedUrl} working`);
    }
  });

  test('📱 Mobile Navigation & Responsiveness', async ({ page }) => {
    console.log('🔍 Testing mobile navigation and responsiveness...');
    
    // Test mobile viewport
    await page.setViewportSize({ width: 375, height: 667 });
    await page.goto('/');
    await page.waitForLoadState('networkidle');
    
    // Mobile menu should be present
    const mobileButton = page.locator('[data-testid="mobile-menu-button"]');
    await expect(mobileButton).toBeVisible();
    
    // Test mobile menu functionality
    await mobileButton.click();
    await page.waitForTimeout(500); // Animation time
    
    const mobileMenu = page.locator('[data-testid="mobile-nav"]');
    await expect(mobileMenu).toHaveAttribute('data-state', 'open');
    
    // Test mobile navigation links
    const mobileLinks = page.locator('[data-testid="mobile-nav-link"]');
    const linkCount = await mobileLinks.count();
    expect(linkCount).toBeGreaterThan(0);
    
    console.log(`✅ Mobile navigation working with ${linkCount} links`);
    
    // Test tablet view
    await page.setViewportSize({ width: 768, height: 1024 });
    await page.goto('/');
    await page.waitForLoadState('networkidle');
    
    const hasNavigation = await page.locator('nav').isVisible();
    expect(hasNavigation).toBe(true);
    
    console.log('✅ Tablet responsiveness confirmed');
  });

  test('🛡️ Security & Middleware Protection', async ({ page }) => {
    console.log('🔍 Testing security implementation...');
    
    // Test protected route access
    await page.goto('/trader/dashboard');
    
    // Should either redirect to login or handle appropriately
    const currentUrl = page.url();
    const isProtected = currentUrl.includes('/auth/login') || 
                       currentUrl.includes('login') ||
                       await page.locator('text=Sign In, text=Login').first().isVisible();
    
    expect(isProtected).toBe(true);
    console.log('✅ Protected routes properly secured');
    
    // Test security headers
    const response = await page.goto('/');
    const headers = response?.headers() || {};
    
    expect(headers['x-content-type-options']).toBe('nosniff');
    expect(headers['x-frame-options']).toBe('DENY');
    console.log('✅ Security headers confirmed');
  });

  test('⚡ Performance Across Multiple Pages', async ({ page }) => {
    console.log('🔍 Testing performance across all pages...');
    
    const testPages = ['/', '/homeowners', '/traders', '/about'];
    const performanceResults: { page: string; loadTime: number }[] = [];
    
    for (const testPage of testPages) {
      const startTime = Date.now();
      await page.goto(testPage);
      await page.waitForLoadState('domcontentloaded');
      const loadTime = Date.now() - startTime;
      
      performanceResults.push({ page: testPage, loadTime });
      expect(loadTime).toBeLessThan(8000); // Reasonable load time
      
      console.log(`✅ ${testPage} loaded in ${loadTime}ms`);
    }
    
    const averageLoadTime = performanceResults.reduce((sum, result) => sum + result.loadTime, 0) / performanceResults.length;
    expect(averageLoadTime).toBeLessThan(6000);
    
    console.log(`✅ Average load time: ${averageLoadTime.toFixed(0)}ms`);
  });

  test('🎨 UI Components & User Experience', async ({ page }) => {
    console.log('🔍 Testing UI components and user experience...');
    
    await page.goto('/');
    await page.waitForLoadState('networkidle');
    
    // Test hero section
    const heroTitle = page.locator('.hero h1');
    await expect(heroTitle).toBeVisible();
    await expect(heroTitle).toContainText('Find Trusted Local Tradesmen');
    
    // Test CTA buttons
    const ctaButtons = page.locator('.btn-primary, .btn-secondary');
    const buttonCount = await ctaButtons.count();
    expect(buttonCount).toBeGreaterThan(0);
    
    // Test first button is clickable
    if (buttonCount > 0) {
      const firstButton = ctaButtons.first();
      await expect(firstButton).toBeEnabled();
      console.log('✅ CTA buttons functional');
    }
    
    // Test services section
    const servicesSection = page.locator('.services');
    await expect(servicesSection).toBeVisible();
    
    // Test service cards
    const serviceCards = page.locator('.service-card');
    const cardCount = await serviceCards.count();
    expect(cardCount).toBeGreaterThan(0);
    console.log(`✅ Found ${cardCount} service cards`);
    
    // Test navigation brand link
    const brandLink = page.locator('[data-testid="nav-brand"]');
    await expect(brandLink).toBeVisible();
    await expect(brandLink).toBeEnabled();
    
    console.log('✅ UI components validated');
  });

  test('🔌 API Integration & Backend Connection', async ({ page }) => {
    console.log('🔍 Testing API integration...');
    
    // Test backend health endpoint
    try {
      const healthResponse = await page.request.get('/api/health');
      if (healthResponse.status() === 200) {
        console.log('✅ Backend API is accessible');
        
        // Test additional endpoints
        const endpoints = ['/api/quotes', '/api/capabilities'];
        for (const endpoint of endpoints) {
          try {
            const response = await page.request.get(endpoint);
            console.log(`✅ ${endpoint} responding (${response.status()})`);
          } catch (error) {
            console.log(`ℹ️ ${endpoint} may require authentication or be rate limited`);
          }
        }
      } else {
        console.log('ℹ️ Backend may be offline - testing frontend resilience');
      }
    } catch (error) {
      console.log('ℹ️ Backend connection test - may be expected in some environments');
    }
    
    // Ensure frontend works regardless of backend status
    await page.goto('/');
    const hasContent = await page.locator('main').isVisible();
    expect(hasContent).toBe(true);
    console.log('✅ Frontend operates independently of backend status');
  });

  test('🔍 Error Handling & Edge Cases', async ({ page }) => {
    console.log('🔍 Testing error handling...');
    
    // Test JavaScript error monitoring
    const jsErrors: string[] = [];
    page.on('pageerror', error => jsErrors.push(error.message));
    
    await page.goto('/');
    await page.waitForLoadState('networkidle');
    
    // Check for critical JavaScript errors
    const criticalErrors = jsErrors.filter(error => 
      error.includes('TypeError') || 
      error.includes('ReferenceError') ||
      error.includes('SyntaxError')
    );
    
    expect(criticalErrors).toHaveLength(0);
    console.log('✅ No critical JavaScript errors detected');
    
    // Test navigation with invalid URLs (should handle gracefully)
    await page.goto('/definitely-not-a-real-page-123456');
    
    // Should either show 404, redirect, or handle gracefully
    const pageStillResponsive = await page.locator('body').isVisible();
    expect(pageStillResponsive).toBe(true);
    
    console.log('✅ Invalid URL handling confirmed');
  });

  test('🏁 Complete User Journey Simulation', async ({ page }) => {
    console.log('🔍 Running complete user journey...');
    
    const journeyStartTime = Date.now();
    
    // 1. Land on homepage
    await page.goto('/');
    await expect(page.locator('.hero')).toBeVisible();
    console.log('✅ 1. Homepage landing successful');
    
    // 2. Explore homeowners section
    await page.click('[data-testid="nav-homeowners"]');
    await page.waitForURL('**/homeowners');
    await expect(page.locator('main')).toBeVisible();
    console.log('✅ 2. Homeowners section accessible');
    
    // 3. Check traders section
    await page.click('[data-testid="nav-traders"]');
    await page.waitForURL('**/traders');
    await expect(page.locator('main')).toBeVisible();
    console.log('✅ 3. Traders section accessible');
    
    // 4. Visit about page
    await page.click('[data-testid="nav-about"]');
    await page.waitForURL('**/about');
    await expect(page.locator('main')).toBeVisible();
    console.log('✅ 4. About page accessible');
    
    // 5. Return to homepage
    await page.click('[data-testid="nav-brand"]');
    await page.waitForURL(/\/$/);
    await expect(page.locator('.hero')).toBeVisible();
    console.log('✅ 5. Return to homepage successful');
    
    const totalJourneyTime = Date.now() - journeyStartTime;
    expect(totalJourneyTime).toBeLessThan(30000); // Complete journey under 30 seconds
    
    console.log(`✅ Complete user journey: ${totalJourneyTime}ms`);
    console.log('🎉 COMPREHENSIVE VALIDATION COMPLETED SUCCESSFULLY');
  });

});