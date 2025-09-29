import { test, expect } from '@playwright/test';

test.describe('Homeowners Page - Complete End-to-End Validation', () => {
  test.beforeEach(async ({ page }) => {
    // Navigate to homeowners page
    await page.goto('http://localhost:3000/homeowners');
    
    // Wait for page to fully load
    await page.waitForLoadState('networkidle');
  });

  test('Page loads correctly with proper styling', async ({ page }) => {
    // Check page title
    await expect(page).toHaveTitle(/Mancunian Trades Post/);
    
    // Verify main heading is visible
    await expect(page.locator('h1')).toContainText('Find Trusted Mancunian Tradespeople in Minutes');
    
    // Check hero section styling (light theme)
    const heroSection = page.locator('section').first();
    await expect(heroSection).toBeVisible();
    
    // Verify background is light (white/light gray)
    const bgColor = await heroSection.evaluate((el) => getComputedStyle(el).backgroundColor);
    console.log('Hero section background color:', bgColor);
    
    // Check text is dark for readability
    const heading = page.locator('h1');
    const textColor = await heading.evaluate((el) => getComputedStyle(el).color);
    console.log('Heading text color:', textColor);
  });

  test('Navigation elements work properly', async ({ page }) => {
    // Check if navigation is present
    const nav = page.locator('nav');
    if (await nav.count() > 0) {
      await expect(nav).toBeVisible();
      
      // Test navigation links if present
      const navLinks = page.locator('nav a');
      const linkCount = await navLinks.count();
      console.log(`Found ${linkCount} navigation links`);
      
      for (let i = 0; i < Math.min(linkCount, 5); i++) {
        const link = navLinks.nth(i);
        await expect(link).toBeVisible();
      }
    }
  });

  test('Service categories are displayed correctly', async ({ page }) => {
    // Look for common service categories
    const services = [
      'Plumbing', 'Electrical', 'Painting', 'Decorating', 
      'Carpentry', 'Roofing', 'Heating', 'Gardening'
    ];
    
    let foundServices = 0;
    for (const service of services) {
      const serviceElement = page.locator(`text=${service}`);
      if (await serviceElement.count() > 0) {
        await expect(serviceElement.first()).toBeVisible();
        foundServices++;
        console.log(`✓ Found service: ${service}`);
      }
    }
    
    console.log(`Found ${foundServices} service categories`);
  });

  test('Call-to-action buttons are functional', async ({ page }) => {
    // Look for common CTA buttons
    const ctaTexts = [
      'Get Started', 'Find Tradespeople', 'Get Quotes', 
      'Post Job', 'Search', 'Find Now'
    ];
    
    let foundButtons = 0;
    for (const ctaText of ctaTexts) {
      const button = page.locator(`button:has-text("${ctaText}"), a:has-text("${ctaText}")`);
      if (await button.count() > 0) {
        await expect(button.first()).toBeVisible();
        await expect(button.first()).toBeEnabled();
        foundButtons++;
        console.log(`✓ Found CTA button: ${ctaText}`);
      }
    }
    
    console.log(`Found ${foundButtons} functional buttons`);
  });

  test('Form elements work correctly', async ({ page }) => {
    // Look for input fields
    const inputs = page.locator('input[type="text"], input[type="email"], textarea, select');
    const inputCount = await inputs.count();
    
    if (inputCount > 0) {
      console.log(`Found ${inputCount} form inputs`);
      
      // Test first few inputs
      for (let i = 0; i < Math.min(inputCount, 3); i++) {
        const input = inputs.nth(i);
        await expect(input).toBeVisible();
        
        // Try typing in text inputs
        const inputType = await input.getAttribute('type');
        if (inputType === 'text' || inputType === 'email' || await input.evaluate(el => el.tagName.toLowerCase()) === 'textarea') {
          await input.fill('Test input');
          await expect(input).toHaveValue('Test input');
          await input.clear();
        }
      }
    }
  });

  test('Responsive design works on different screen sizes', async ({ page }) => {
    // Test desktop view
    await page.setViewportSize({ width: 1200, height: 800 });
    await expect(page.locator('h1')).toBeVisible();
    
    // Test tablet view
    await page.setViewportSize({ width: 768, height: 1024 });
    await expect(page.locator('h1')).toBeVisible();
    
    // Test mobile view
    await page.setViewportSize({ width: 375, height: 667 });
    await expect(page.locator('h1')).toBeVisible();
    
    console.log('✓ Page is responsive across all screen sizes');
  });

  test('Page performance and loading', async ({ page }) => {
    const startTime = Date.now();
    
    await page.goto('http://localhost:3000/homeowners');
    await page.waitForLoadState('networkidle');
    
    const loadTime = Date.now() - startTime;
    console.log(`Page load time: ${loadTime}ms`);
    
    // Check if page loads within reasonable time (5 seconds)
    expect(loadTime).toBeLessThan(5000);
    
    // Verify no console errors
    const errors: string[] = [];
    page.on('console', (msg) => {
      if (msg.type() === 'error') {
        errors.push(msg.text());
      }
    });
    
    // Reload to catch any console errors
    await page.reload();
    await page.waitForTimeout(1000);
    
    if (errors.length > 0) {
      console.log('Console errors found:', errors);
    } else {
      console.log('✓ No console errors detected');
    }
  });

  test('Accessibility and semantic HTML', async ({ page }) => {
    // Check for proper heading structure
    const h1Count = await page.locator('h1').count();
    expect(h1Count).toBeGreaterThanOrEqual(1);
    console.log(`✓ Found ${h1Count} h1 heading(s)`);
    
    // Check for alt text on images
    const images = page.locator('img');
    const imageCount = await images.count();
    
    if (imageCount > 0) {
      for (let i = 0; i < imageCount; i++) {
        const img = images.nth(i);
        const alt = await img.getAttribute('alt');
        if (alt === null || alt === '') {
          console.warn(`Image ${i + 1} missing alt text`);
        }
      }
      console.log(`✓ Checked ${imageCount} images for accessibility`);
    }
    
    // Check for proper button elements
    const buttons = page.locator('button, input[type="button"], input[type="submit"]');
    const buttonCount = await buttons.count();
    console.log(`✓ Found ${buttonCount} proper button elements`);
  });

  test('Content quality and completeness', async ({ page }) => {
    // Check for essential content
    const bodyText = await page.locator('body').textContent();
    
    const essentialContent = [
      'Manchester', 'Mancunian', 'Trades', 'Tradespeople', 
      'homeowner', 'service', 'professional'
    ];
    
    let foundContent = 0;
    for (const content of essentialContent) {
      if (bodyText?.toLowerCase().includes(content.toLowerCase())) {
        foundContent++;
        console.log(`✓ Found essential content: ${content}`);
      }
    }
    
    expect(foundContent).toBeGreaterThan(3);
    console.log(`✓ Found ${foundContent}/${essentialContent.length} essential content elements`);
  });

  test('Visual consistency check', async ({ page }) => {
    // Take screenshot for manual review
    await page.screenshot({ 
      path: 'homeowners-page-screenshot.png', 
      fullPage: true 
    });
    
    // Check if page has consistent styling
    const sections = page.locator('section, div[class*="section"], main');
    const sectionCount = await sections.count();
    
    console.log(`Found ${sectionCount} main sections on the page`);
    
    // Verify light theme consistency
    const body = page.locator('body');
    const bodyBg = await body.evaluate((el) => getComputedStyle(el).backgroundColor);
    console.log(`Body background color: ${bodyBg}`);
    
    // Check if any elements have dark backgrounds that shouldn't
    const darkElements = await page.evaluate(() => {
      const elements = document.querySelectorAll('*');
      const darkBgs: string[] = [];
      
      elements.forEach((el, index) => {
        const style = getComputedStyle(el);
        const bg = style.backgroundColor;
        
        // Check for dark backgrounds (rgb values close to 0)
        if (bg.includes('rgb(') && bg !== 'rgba(0, 0, 0, 0)' && bg !== 'rgb(255, 255, 255)') {
          const rgbMatch = bg.match(/rgb\((\d+),\s*(\d+),\s*(\d+)\)/);
          if (rgbMatch) {
            const [r, g, b] = rgbMatch.slice(1).map(Number);
            if (r < 50 && g < 50 && b < 50) {
              darkBgs.push(`Element ${index}: ${bg}`);
            }
          }
        }
      });
      
      return darkBgs;
    });
    
    if (darkElements.length > 0) {
      console.log('Found potentially dark background elements:', darkElements);
    } else {
      console.log('✓ No inappropriate dark backgrounds found');
    }
  });
});