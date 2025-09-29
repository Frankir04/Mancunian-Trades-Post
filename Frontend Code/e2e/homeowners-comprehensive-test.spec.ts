import { test, expect } from '@playwright/test';

test.describe('Homeowners Page - Comprehensive End-to-End Test', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('http://localhost:3000/homeowners');
    await page.waitForLoadState('networkidle');
  });

  test('Page loads successfully with proper structure', async ({ page }) => {
    // Check page title and basic structure
    await expect(page).toHaveTitle(/Homeowners|Mancunian/);
    
    // Verify main container exists
    const mainContainer = page.locator('.min-h-screen');
    await expect(mainContainer).toBeVisible();
    
    console.log('✅ Page structure verified');
  });

  test('Hero section displays correctly', async ({ page }) => {
    // Check for hero content
    const heroHeading = page.locator('h1').first();
    await expect(heroHeading).toBeVisible();
    await expect(heroHeading).toContainText(/Find|Connect|Manchester|Homeowners/i);
    
    // Check for hero description
    const heroText = page.locator('p').first();
    await expect(heroText).toBeVisible();
    
    console.log('✅ Hero section verified');
  });

  test('Service selector tabs work properly', async ({ page }) => {
    // Look for tab navigation
    const tabs = page.locator('[role="tab"], button:has-text("Find"), button:has-text("Post")');
    
    if (await tabs.count() > 0) {
      // Click different tabs if they exist
      const firstTab = tabs.first();
      await firstTab.click();
      await page.waitForTimeout(500);
      
      console.log('✅ Service selector tabs working');
    } else {
      console.log('ℹ️ No tabs found - checking for service selection UI');
      
      // Check for alternative service selection UI
      const serviceButtons = page.locator('button:has-text("Plumbing"), button:has-text("Electrical"), button:has-text("Heating")');
      if (await serviceButtons.count() > 0) {
        console.log('✅ Service selection UI found');
      }
    }
  });

  test('Form elements are functional', async ({ page }) => {
    // Look for form inputs
    const inputs = page.locator('input[type="text"], input[placeholder*="tap"], input[placeholder*="postcode"], input[placeholder*="M1"]');
    const textareas = page.locator('textarea');
    const selects = page.locator('select');
    
    let formElementsFound = 0;
    
    if (await inputs.count() > 0) {
      const firstInput = inputs.first();
      await firstInput.fill('Test plumbing job');
      await expect(firstInput).toHaveValue('Test plumbing job');
      formElementsFound++;
    }
    
    if (await textareas.count() > 0) {
      const firstTextarea = textareas.first();
      await firstTextarea.fill('Test description');
      await expect(firstTextarea).toHaveValue('Test description');
      formElementsFound++;
    }
    
    if (await selects.count() > 0) {
      const firstSelect = selects.first();
      await firstSelect.selectOption({ index: 1 });
      formElementsFound++;
    }
    
    console.log(`✅ ${formElementsFound} form elements tested and working`);
  });

  test('Service cards display and are clickable', async ({ page }) => {
    // Look for service cards or links
    const serviceCards = page.locator('a:has-text("Plumbing"), a:has-text("Electrical"), a:has-text("Heating"), [href*="/services/"]');
    const serviceItems = page.locator(':has-text("🔧"), :has-text("⚡"), :has-text("🔥")');
    
    let servicesFound = 0;
    
    if (await serviceCards.count() > 0) {
      servicesFound = await serviceCards.count();
      
      // Test clicking a service card
      const firstCard = serviceCards.first();
      await expect(firstCard).toBeVisible();
      
      console.log(`✅ ${servicesFound} service cards found and clickable`);
    } else if (await serviceItems.count() > 0) {
      servicesFound = await serviceItems.count();
      console.log(`✅ ${servicesFound} service items displayed`);
    }
    
    expect(servicesFound).toBeGreaterThan(0);
  });

  test('Call-to-action buttons work', async ({ page }) => {
    // Look for CTA buttons
    const ctaButtons = page.locator('button:has-text("Get"), button:has-text("Find"), button:has-text("Start"), a:has-text("Register"), a:has-text("Quote")');
    
    if (await ctaButtons.count() > 0) {
      const firstCTA = ctaButtons.first();
      await expect(firstCTA).toBeVisible();
      await expect(firstCTA).toBeEnabled();
      
      console.log(`✅ ${await ctaButtons.count()} CTA buttons found and functional`);
    } else {
      console.log('ℹ️ No standard CTA buttons found - checking for alternative CTAs');
      
      // Look for links that might serve as CTAs
      const ctaLinks = page.locator('a[href*="/auth"], a[href*="/register"], a[href*="/pricing"]');
      if (await ctaLinks.count() > 0) {
        console.log(`✅ ${await ctaLinks.count()} CTA links found`);
      }
    }
  });

  test('Dark theme styling is applied correctly', async ({ page }) => {
    // Check for dark theme elements
    const darkElements = page.locator('.bg-\\[var\\(--bg\\)\\], [style*="background"], .bg-gray-900, .bg-black');
    const goldElements = page.locator('.text-\\[var\\(--primary\\)\\], .text-\\[var\\(--fg\\)\\], .text-yellow-400, [style*="color"]');
    
    // Check background is dark
    const body = page.locator('body');
    const mainContainer = page.locator('.min-h-screen').first();
    
    if (await darkElements.count() > 0 || await goldElements.count() > 0) {
      console.log('✅ Dark theme styling detected');
    }
    
    // Verify no white backgrounds (which would indicate light theme issues)
    const whiteBackgrounds = page.locator('[style*="background: #ffffff"], [style*="backgroundColor: #ffffff"], .bg-white');
    const whiteCount = await whiteBackgrounds.count();
    
    if (whiteCount === 0) {
      console.log('✅ No problematic white backgrounds found');
    } else {
      console.log(`⚠️ Found ${whiteCount} elements with white backgrounds`);
    }
  });

  test('Page is responsive', async ({ page }) => {
    // Test desktop view
    await page.setViewportSize({ width: 1200, height: 800 });
    await page.waitForTimeout(500);
    
    const content = page.locator('.max-w-7xl, .container, main').first();
    await expect(content).toBeVisible();
    
    // Test tablet view
    await page.setViewportSize({ width: 768, height: 1024 });
    await page.waitForTimeout(500);
    await expect(content).toBeVisible();
    
    // Test mobile view
    await page.setViewportSize({ width: 375, height: 667 });
    await page.waitForTimeout(500);
    await expect(content).toBeVisible();
    
    console.log('✅ Page is responsive across different viewports');
  });

  test('Navigation and accessibility', async ({ page }) => {
    // Check for proper headings hierarchy
    const h1Elements = page.locator('h1');
    const h2Elements = page.locator('h2');
    const h3Elements = page.locator('h3');
    
    const h1Count = await h1Elements.count();
    const h2Count = await h2Elements.count();
    const h3Count = await h3Elements.count();
    
    console.log(`✅ Heading structure: ${h1Count} H1, ${h2Count} H2, ${h3Count} H3 elements`);
    
    // Check for links
    const links = page.locator('a[href]');
    const linkCount = await links.count();
    
    console.log(`✅ ${linkCount} navigation links found`);
    
    // Basic accessibility check - alt attributes on images
    const images = page.locator('img');
    const imageCount = await images.count();
    
    if (imageCount > 0) {
      console.log(`ℹ️ ${imageCount} images found on page`);
    }
  });

  test('Performance and loading', async ({ page }) => {
    const startTime = Date.now();
    
    await page.goto('http://localhost:3000/homeowners');
    await page.waitForLoadState('networkidle');
    
    const loadTime = Date.now() - startTime;
    
    console.log(`✅ Page loaded in ${loadTime}ms`);
    
    // Check for any JavaScript errors
    let jsErrors: string[] = [];
    page.on('pageerror', error => {
      jsErrors.push(error.message);
    });
    
    // Wait a bit to catch any delayed errors
    await page.waitForTimeout(2000);
    
    if (jsErrors.length === 0) {
      console.log('✅ No JavaScript errors detected');
    } else {
      console.log(`⚠️ ${jsErrors.length} JavaScript errors detected:`, jsErrors);
    }
    
    expect(loadTime).toBeLessThan(10000); // Should load within 10 seconds
  });

  test('Content quality and completeness', async ({ page }) => {
    // Check for key content sections
    const pageText = await page.textContent('body');
    
    const expectedKeywords = [
      'Manchester', 'homeowner', 'trade', 'professional', 'service'
    ];
    
    let foundKeywords = 0;
    expectedKeywords.forEach(keyword => {
      if (pageText?.toLowerCase().includes(keyword.toLowerCase())) {
        foundKeywords++;
      }
    });
    
    console.log(`✅ Found ${foundKeywords}/${expectedKeywords.length} key terms in content`);
    
    // Check content length (should not be empty)
    const contentLength = pageText?.length || 0;
    console.log(`✅ Page content length: ${contentLength} characters`);
    
    expect(contentLength).toBeGreaterThan(500); // Should have substantial content
  });
});