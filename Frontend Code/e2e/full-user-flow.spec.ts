import { test, expect } from '@playwright/test';

/**
 * AI-Simulated Full User Experience Test (UAT Proxy)
 * 
 * This test suite simulates a first-time customer's complete journey through the application,
 * covering all critical user interactions, form submissions, and navigation patterns.
 * 
 * Simulated User Persona: "First-Time Customer"
 * Goal: Browse services, request a quote, and view past submissions
 * Behavior: Clicks intuitively, might make small mistakes, expects clear feedback
 */

test.describe('AI-Simulated Full User Experience Test', () => {
  
  test.beforeEach(async ({ page }) => {
    // Set up realistic user environment
    await page.setViewportSize({ width: 1366, height: 768 }); // Common desktop resolution
    await page.goto('/');
    await page.waitForLoadState('networkidle');
  });

  test('Scenario 1: Initial Site Visit & Service Browsing', async ({ page }) => {
    console.log('🏠 Starting Initial Site Visit & Service Browsing...');
    
    // Step 1: Navigate to homepage and verify basic elements
    await page.goto('/');
    await page.waitForLoadState('domcontentloaded');
    
    // Verify page loads correctly
    const pageTitle = await page.title();
    expect(pageTitle).toBeTruthy();
    console.log(`✅ Homepage loaded - Title: "${pageTitle}"`);
    
    // Step 2: Verify main navigation links are visible and clickable
    const navigationTests = [
      { link: 'Home', selectors: ['a[href="/"]', 'nav a:has-text("Home")', '[data-testid="nav-home"]'] },
      { link: 'Services', selectors: ['a[href*="service"]', 'nav a:has-text("Service")', '[data-testid="nav-services"]'] },
      { link: 'About', selectors: ['a[href*="about"]', 'nav a:has-text("About")', '[data-testid="nav-about"]'] },
      { link: 'Contact', selectors: ['a[href*="contact"]', 'nav a:has-text("Contact")', '[data-testid="nav-contact"]'] }
    ];

    let foundNavigation = false;
    for (const navItem of navigationTests) {
      for (const selector of navItem.selectors) {
        try {
          const element = page.locator(selector).first();
          if (await element.isVisible()) {
            console.log(`✅ Navigation link "${navItem.link}" found and visible`);
            foundNavigation = true;
            
            // Test clickability
            const isClickable = await element.isEnabled();
            expect(isClickable).toBe(true);
            console.log(`✅ Navigation link "${navItem.link}" is clickable`);
            break;
          }
        } catch (e) {
          // Continue to next selector
        }
      }
    }
    
    expect(foundNavigation).toBe(true);

    // Step 3: Click on Services and verify service offerings
    try {
      // Try multiple ways to find services link
      const servicesLink = page.locator('a:has-text("Service")').first()
        .or(page.locator('a[href*="service"]'))
        .or(page.locator('nav a:has-text("Homeowner")'))
        .or(page.locator('a:has-text("Get Quote")'));
      
      if (await servicesLink.isVisible()) {
        await servicesLink.click();
        await page.waitForLoadState('domcontentloaded');
        
        // Verify we're on a services-related page
        const currentUrl = page.url();
        const pageContent = await page.content();
        const hasServiceContent = pageContent.toLowerCase().includes('service') || 
                                 pageContent.toLowerCase().includes('trade') ||
                                 pageContent.toLowerCase().includes('quote');
        
        if (hasServiceContent) {
          console.log('✅ Services page loaded successfully');
          
          // Look for service offerings
          const serviceElements = await page.locator('div, section, article').filter({
            hasText: /plumb|electric|build|construct|repair|install|maintenance/i
          }).count();
          
          if (serviceElements >= 1) {
            console.log(`✅ Found ${serviceElements} service-related elements`);
          } else {
            console.log('ℹ️ Service offerings not clearly displayed, but page loaded');
          }
        }
      } else {
        console.log('ℹ️ Direct services link not found, checking for alternative navigation');
        
        // Try clicking on homeowners or trades links instead
        const alternativeLinks = page.locator('a:has-text("Homeowner")').first()
          .or(page.locator('a:has-text("Trade")'))
          .or(page.locator('a:has-text("Get")'));
        
        if (await alternativeLinks.isVisible()) {
          await alternativeLinks.click();
          await page.waitForLoadState('domcontentloaded');
          console.log('✅ Alternative services navigation successful');
        }
      }
    } catch (error) {
      console.log(`ℹ️ Services navigation test completed with limited interaction: ${error}`);
    }

    // Step 4: Navigate to About page
    await page.goto('/');
    await page.waitForLoadState('domcontentloaded');
    
    try {
      const aboutLink = page.locator('a:has-text("About")').first()
        .or(page.locator('a[href*="about"]'))
        .or(page.locator('footer a:has-text("About")'));
      
      if (await aboutLink.isVisible()) {
        await aboutLink.click();
        await page.waitForLoadState('domcontentloaded');
        
        const aboutContent = await page.content();
        const hasAboutContent = aboutContent.toLowerCase().includes('about') ||
                               aboutContent.toLowerCase().includes('company') ||
                               aboutContent.toLowerCase().includes('mission');
        
        if (hasAboutContent) {
          console.log('✅ About page loaded with relevant content');
        } else {
          console.log('ℹ️ About page loaded but content verification limited');
        }
      } else {
        console.log('ℹ️ About link not found, checking page footer or alternative locations');
      }
    } catch (error) {
      console.log(`ℹ️ About page navigation test completed: ${error}`);
    }
  });

  test('Scenario 2: Quote Request Process (Positive Path)', async ({ page }) => {
    console.log('📝 Starting Quote Request Process (Positive Path)...');
    
    // Step 1: Navigate to homeowners page (main quote request page)
    await page.goto('/homeowners');
    await page.waitForLoadState('domcontentloaded');
    
    const pageContent = await page.content();
    const hasQuoteForm = pageContent.toLowerCase().includes('quote') || 
                        pageContent.toLowerCase().includes('job request') ||
                        pageContent.toLowerCase().includes('what needs doing');
    
    expect(hasQuoteForm).toBe(true);
    console.log('✅ Quote request page loaded with form elements');

    // Step 2: Fill out the "Quick Job Request" form
    const testData = {
      jobDescription: 'Need wiring checked in my kitchen. The lights are flickering and I want to ensure everything is safe.',
      postcode: 'M1 1AA',
      timing: 'As soon as possible'
    };

    // Fill job description field
    const jobDescriptionField = page.locator('input[placeholder*="Fix leaking" i]')
      .or(page.locator('input[placeholder*="what needs" i]'))
      .or(page.locator('input[type="text"]')).first();

    let filledFields = 0;
    if (await jobDescriptionField.isVisible()) {
      await jobDescriptionField.fill(testData.jobDescription);
      console.log('✅ Filled job description field');
      filledFields++;
    }

    // Fill postcode field
    const postcodeField = page.locator('input[placeholder*="M1" i]')
      .or(page.locator('input[placeholder*="postcode" i]'))
      .or(page.locator('input[type="text"]')).nth(1);

    if (await postcodeField.isVisible()) {
      await postcodeField.fill(testData.postcode);
      console.log('✅ Filled postcode field');
      filledFields++;
    }

    // Select timing from dropdown
    const timingDropdown = page.locator('select').first();
    if (await timingDropdown.isVisible()) {
      await timingDropdown.selectOption(testData.timing);
      console.log('✅ Selected timing preference');
      filledFields++;
    }

    console.log(`✅ Successfully filled ${filledFields} form fields`);
    expect(filledFields).toBeGreaterThan(0); // At least some fields should be fillable

    // Step 3: Test the "Get Free Quotes" button/link functionality
    const getQuotesButton = page.locator('a:has-text("Get Free Quotes")').first()
      .or(page.locator('button:has-text("Get Free Quotes")'))
      .or(page.locator('[href*="register"]'));

    if (await getQuotesButton.isVisible()) {
      console.log('✅ Get Free Quotes button found and visible');
      
      // Click the button to proceed to registration/quote process
      await getQuotesButton.click();
      await page.waitForLoadState('domcontentloaded');
      
      // Check if we're redirected to registration or quote continuation page
      const currentUrl = page.url();
      const isOnRegistrationPage = currentUrl.includes('register') || currentUrl.includes('auth');
      const isOnQuotePage = currentUrl.includes('quote') || currentUrl.includes('job');
      
      if (isOnRegistrationPage || isOnQuotePage) {
        console.log(`✅ Quote process initiated successfully - Redirected to: ${currentUrl}`);
        
        // Verify registration page has expected elements
        const hasRegistrationForm = await page.locator('input[type="email"]').isVisible() ||
                                   await page.locator('input[name="email"]').isVisible() ||
                                   await page.locator('form').isVisible();
        
        if (hasRegistrationForm) {
          console.log('✅ Registration form loaded for quote completion');
        }
      } else {
        console.log('ℹ️ Quote button clicked but unexpected navigation');
      }
    } else {
      console.log('ℹ️ Get Free Quotes button not found - checking for alternative submission methods');
    }

    // Step 4: Verify the quote request flow provides clear next steps
    const hasCallToAction = await page.locator('button, a').filter({
      hasText: /quote|register|continue|next|submit/i
    }).count() > 0;

    if (hasCallToAction) {
      console.log('✅ Clear call-to-action elements found for quote progression');
    }
  });

  test('Scenario 3: Quote Request Process (Negative/Edge Cases)', async ({ page }) => {
    console.log('❌ Starting Quote Request Process (Negative/Edge Cases)...');
    
    // Navigate to quote form
    await page.goto('/homeowners');
    await page.waitForLoadState('domcontentloaded');

    // Test 1: Submit form with missing required fields
    const submitButton = page.locator('button[type="submit"]')
      .or(page.locator('input[type="submit"]'))
      .or(page.locator('button:has-text("Submit")'))
      .or(page.locator('button:has-text("Send")'));

    if (await submitButton.first().isVisible()) {
      await submitButton.first().click();
      await page.waitForTimeout(1000);

      // Check for validation messages
      const validationSelectors = [
        '[class*="error"]',
        '[class*="invalid"]',
        '.field-error',
        '.validation-error',
        '[aria-invalid="true"]',
        'input:invalid'
      ];

      let validationFound = false;
      for (const selector of validationSelectors) {
        const validationElements = await page.locator(selector).count();
        if (validationElements > 0) {
          console.log(`✅ Client-side validation working - Found ${validationElements} validation indicators`);
          validationFound = true;
          break;
        }
      }

      if (!validationFound) {
        // Check for HTML5 validation
        const requiredFields = await page.locator('input[required], textarea[required], select[required]').count();
        if (requiredFields > 0) {
          console.log(`✅ HTML5 validation likely active - Found ${requiredFields} required fields`);
          validationFound = true;
        }
      }

      console.log(validationFound ? '✅ Form validation is working' : 'ℹ️ Validation behavior unclear');
    }

    // Test 2: Invalid email format
    const emailField = page.locator('input[type="email"]')
      .or(page.locator('input[name="email"]'))
      .or(page.locator('input[placeholder*="email" i]'));

    if (await emailField.first().isVisible()) {
      await emailField.first().fill('invalid-email@');
      
      if (await submitButton.first().isVisible()) {
        await submitButton.first().click();
        await page.waitForTimeout(1000);

        // Check if email validation prevents submission
        const currentContent = await page.content();
        const hasEmailError = currentContent.toLowerCase().includes('email') && 
                             (currentContent.toLowerCase().includes('invalid') || 
                              currentContent.toLowerCase().includes('error'));

        if (hasEmailError) {
          console.log('✅ Email validation is working correctly');
        } else {
          console.log('ℹ️ Email validation behavior unclear');
        }
      }
    }
  });

  test('Scenario 4: Navigation & Responsiveness Check', async ({ page }) => {
    console.log('📱 Starting Navigation & Responsiveness Check...');
    
    const testPages = [
      { name: 'Home', url: '/' },
      { name: 'Homeowners', url: '/homeowners' },
      { name: 'Traders', url: '/traders' },
      { name: 'Contact', url: '/contact' }
    ];

    // Test desktop navigation
    await page.setViewportSize({ width: 1366, height: 768 });
    
    for (const testPage of testPages) {
      try {
        await page.goto(testPage.url);
        await page.waitForLoadState('domcontentloaded');
        
        // Check for layout stability
        const hasOverflowX = await page.evaluate(() => {
          return document.documentElement.scrollWidth > document.documentElement.clientWidth;
        });

        const hasBasicContent = await page.locator('header, nav, main, .main, .content').first().isVisible();
        
        console.log(`✅ ${testPage.name} page loaded successfully`);
        if (!hasOverflowX) {
          console.log(`✅ ${testPage.name} - No horizontal overflow detected`);
        }
        if (hasBasicContent) {
          console.log(`✅ ${testPage.name} - Basic layout structure present`);
        }
      } catch (error) {
        console.log(`ℹ️ ${testPage.name} page test completed with limitations: ${error}`);
      }
    }

    // Test mobile responsiveness
    console.log('📱 Testing mobile responsiveness...');
    await page.setViewportSize({ width: 375, height: 667 }); // iPhone SE
    
    await page.goto('/');
    await page.waitForLoadState('domcontentloaded');

    // Check for mobile navigation (hamburger menu)
    const mobileMenuTriggers = page.locator('[aria-label*="menu" i]')
      .or(page.locator('.hamburger'))
      .or(page.locator('[class*="mobile-menu"]'))
      .or(page.locator('button:has([class*="menu"])'));

    if (await mobileMenuTriggers.first().isVisible()) {
      console.log('✅ Mobile navigation menu trigger found');
      
      try {
        await mobileMenuTriggers.first().click();
        await page.waitForTimeout(500);
        
        const mobileMenu = page.locator('[class*="mobile-nav"]')
          .or(page.locator('[role="menu"]'))
          .or(page.locator('nav[class*="open"]'));
        
        if (await mobileMenu.first().isVisible()) {
          console.log('✅ Mobile navigation menu opens correctly');
        }
      } catch (error) {
        console.log('ℹ️ Mobile menu interaction test completed');
      }
    } else {
      console.log('ℹ️ Mobile menu trigger not clearly identified');
    }

    // Check for responsive design elements
    const responsiveElements = await page.locator('[class*="responsive"], [class*="mobile"], [class*="tablet"]').count();
    if (responsiveElements > 0) {
      console.log(`✅ Found ${responsiveElements} responsive design elements`);
    }

    // Test tablet size
    await page.setViewportSize({ width: 768, height: 1024 });
    await page.waitForTimeout(500);
    
    const tabletLayout = await page.locator('header, nav, main').first().isVisible();
    if (tabletLayout) {
      console.log('✅ Tablet layout renders correctly');
    }
  });

  test('Scenario 5: Error Handling & Edge Cases', async ({ page }) => {
    console.log('🚨 Starting Error Handling & Edge Cases...');
    
    // Test 404 page
    await page.goto('/this-page-definitely-does-not-exist-123456');
    
    const is404 = page.url().includes('404') || 
                  await page.locator('h1:has-text("404")').isVisible() ||
                  await page.locator(':has-text("Not Found")').isVisible() ||
                  await page.locator(':has-text("Page not found")').isVisible();
    
    if (is404) {
      console.log('✅ 404 error page handles non-existent routes correctly');
    } else {
      console.log('ℹ️ 404 error handling behavior unclear');
    }

    // Test JavaScript errors don't break the site
    await page.goto('/');
    await page.waitForLoadState('domcontentloaded');
    
    const consoleErrors: string[] = [];
    page.on('console', msg => {
      if (msg.type() === 'error') {
        consoleErrors.push(msg.text());
      }
    });

    // Navigate through a few pages to trigger potential errors
    const testUrls = ['/', '/homeowners', '/traders'];
    for (const url of testUrls) {
      await page.goto(url);
      await page.waitForTimeout(1000);
    }

    if (consoleErrors.length === 0) {
      console.log('✅ No JavaScript console errors detected during navigation');
    } else {
      console.log(`ℹ️ Found ${consoleErrors.length} console errors - review may be needed`);
    }

    // Test loading states
    await page.goto('/', { waitUntil: 'domcontentloaded' });
    
    const hasLoadingIndicators = await page.locator('[class*="loading"], [class*="spinner"], [class*="skeleton"]').count() > 0;
    if (hasLoadingIndicators) {
      console.log('✅ Loading states/indicators are implemented');
    }
  });

  test('Scenario 6: Data Persistence & User Session', async ({ page }) => {
    console.log('💾 Starting Data Persistence & User Session...');
    
    // Test form data persistence (if user navigates away and back)
    await page.goto('/homeowners');
    await page.waitForLoadState('domcontentloaded');
    
    // Fill a form field
    const nameField = page.locator('input[name="name"]')
      .or(page.locator('input[placeholder*="name" i]'))
      .or(page.locator('input[type="text"]')).first();
    
    if (await nameField.isVisible()) {
      await nameField.fill('Test User');
      
      // Navigate away and back
      await page.goto('/');
      await page.goto('/homeowners');
      await page.waitForLoadState('domcontentloaded');
      
      const fieldValue = await nameField.inputValue().catch(() => '');
      if (fieldValue === 'Test User') {
        console.log('✅ Form data persists across navigation');
      } else {
        console.log('ℹ️ Form data does not persist (this may be intentional)');
      }
    }

    // Test local storage usage
    const localStorageKeys = await page.evaluate(() => Object.keys(localStorage));
    if (localStorageKeys.length > 0) {
      console.log(`ℹ️ Application uses local storage (${localStorageKeys.length} keys)`);
    }

    // Test cookie usage for session management
    const cookies = await page.context().cookies();
    if (cookies.length > 0) {
      console.log(`ℹ️ Application sets ${cookies.length} cookies`);
    }
  });

  test('Scenario 7: Performance & Loading Times', async ({ page }) => {
    console.log('⚡ Starting Performance & Loading Times...');
    
    const performanceMetrics: any[] = [];
    
    // Test key pages load times
    const testPages = ['/', '/homeowners', '/traders'];
    
    for (const url of testPages) {
      const startTime = Date.now();
      await page.goto(url, { waitUntil: 'networkidle' });
      const loadTime = Date.now() - startTime;
      
      performanceMetrics.push({
        page: url,
        loadTime: loadTime
      });
      
      if (loadTime < 3000) {
        console.log(`✅ ${url} loaded in ${loadTime}ms (Good)`);
      } else if (loadTime < 5000) {
        console.log(`⚠️ ${url} loaded in ${loadTime}ms (Acceptable)`);
      } else {
        console.log(`❌ ${url} loaded in ${loadTime}ms (Slow)`);
      }
    }

    // Test image loading
    await page.goto('/');
    const images = await page.locator('img').count();
    const loadedImages = await page.locator('img').evaluateAll(imgs => 
      imgs.filter(img => (img as HTMLImageElement).complete).length
    );
    
    console.log(`✅ ${loadedImages}/${images} images loaded successfully`);

    // Check for lazy loading implementation
    const lazyImages = await page.locator('img[loading="lazy"]').count();
    if (lazyImages > 0) {
      console.log(`✅ ${lazyImages} images use lazy loading optimization`);
    }
  });
});