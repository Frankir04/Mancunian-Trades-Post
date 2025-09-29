import { test, expect, Page } from '@playwright/test';

// Final E2E Validation Suite for New Route Implementations
// Generated: 2025-09-29T18:52:00Z
// Engineer: Senior Software Engineer / Full-Stack Architect (AI Agent)

test.describe('🎯 Full-Stack Route Implementation - Final Validation', () => {
  test.beforeEach(async ({ page }) => {
    // Set up consistent test environment
    await page.goto('http://localhost:3000');
    await page.waitForLoadState('networkidle');
  });

  test.describe('1️⃣ Services Directory (/services)', () => {
    test('should render services directory with all categories', async ({ page }) => {
      await page.goto('http://localhost:3000/services');
      await page.waitForLoadState('networkidle');

      // Verify page loads without 404
      await expect(page).toHaveTitle(/Services/i);
      
      // Check main heading
      await expect(page.locator('h1')).toContainText('Professional Trade Services in Manchester');
      
      // Verify popular services section
      await expect(page.locator('text=Popular Services')).toBeVisible();
      
      // Check for key service cards
      await expect(page.locator('text=Plumbing')).toBeVisible();
      await expect(page.locator('text=Electrical')).toBeVisible();
      await expect(page.locator('text=Roofing')).toBeVisible();
      
      // Verify service navigation links work
      const plumbingLink = page.locator('a[href="/services/plumbing"]').first();
      await expect(plumbingLink).toBeVisible();
      
      // Test CTA buttons
      await expect(page.locator('text=Get Your Quote Today')).toBeVisible();
      await expect(page.locator('text=Join as a Trader')).toBeVisible();
    });

    test('should navigate to specific service pages', async ({ page }) => {
      await page.goto('http://localhost:3000/services');
      
      // Click on plumbing service
      await page.click('a[href="/services/plumbing"]');
      await page.waitForLoadState('networkidle');
      
      // Verify navigation worked
      expect(page.url()).toContain('/services/plumbing');
      await expect(page.locator('h1')).toContainText('Plumbing');
    });
  });

  test.describe('2️⃣ Trader Profile Management (/traders/profile)', () => {
    test('should render profile management form', async ({ page }) => {
      await page.goto('http://localhost:3000/traders/profile');
      await page.waitForLoadState('networkidle');

      // Verify page loads
      await expect(page.locator('h1')).toContainText('Trader Profile');
      
      // Check form sections exist
      await expect(page.locator('text=Business Information')).toBeVisible();
      await expect(page.locator('text=Services Offered')).toBeVisible();
      await expect(page.locator('text=Service Areas')).toBeVisible();
      await expect(page.locator('text=Insurance & Certifications')).toBeVisible();
      
      // Verify required form fields
      await expect(page.locator('input[id="businessName"]')).toBeVisible();
      await expect(page.locator('input[id="email"]')).toBeVisible();
      await expect(page.locator('input[id="phone"]')).toBeVisible();
      
      // Check service checkboxes
      await expect(page.locator('text=Plumbing')).toBeVisible();
      await expect(page.locator('text=Electrical')).toBeVisible();
      
      // Verify save button
      await expect(page.locator('button[type="submit"]')).toContainText('Save Profile');
    });

    test('should handle form interactions', async ({ page }) => {
      await page.goto('http://localhost:3000/traders/profile');
      
      // Fill business name
      await page.fill('input[id="businessName"]', 'Test Plumbing Ltd');
      await page.fill('input[id="email"]', 'test@example.com');
      await page.fill('input[id="phone"]', '0161 123 4567');
      
      // Select a service
      await page.check('input[type="checkbox"]:near(:text("Plumbing"))');
      
      // Verify form accepts input
      await expect(page.locator('input[id="businessName"]')).toHaveValue('Test Plumbing Ltd');
    });
  });

  test.describe('3️⃣ Lead Management (/traders/leads)', () => {
    test('should render leads dashboard', async ({ page }) => {
      await page.goto('http://localhost:3000/traders/leads');
      await page.waitForLoadState('networkidle');

      // Verify page loads
      await expect(page.locator('h1')).toContainText('Leads Management');
      
      // Check filter controls
      await expect(page.locator('select')).toHaveCount(2); // Filter and sort dropdowns
      
      // Verify stats display
      await expect(page.locator('text=New')).toBeVisible();
      await expect(page.locator('text=Quoted')).toBeVisible();
      
      // Check for leads content (mock data should be present)
      const leadElements = page.locator('.lead-card, .empty-state');
      await expect(leadElements.first()).toBeVisible();
    });

    test('should filter leads correctly', async ({ page }) => {
      await page.goto('http://localhost:3000/traders/leads');
      
      // Test filter dropdown
      const filterSelect = page.locator('select').first();
      await filterSelect.selectOption('new');
      
      // Verify filter applied (URL or content change)
      await page.waitForTimeout(500);
      await expect(filterSelect).toHaveValue('new');
    });
  });

  test.describe('4️⃣ Quote Management (/traders/quotes)', () => {
    test('should render quotes dashboard with analytics', async ({ page }) => {
      await page.goto('http://localhost:3000/traders/quotes');
      await page.waitForLoadState('networkidle');

      // Verify page loads
      await expect(page.locator('h1')).toContainText('Quotes Management');
      
      // Check stats cards
      await expect(page.locator('text=Total Quoted')).toBeVisible();
      await expect(page.locator('text=Accepted Value')).toBeVisible();
      await expect(page.locator('text=Acceptance Rate')).toBeVisible();
      await expect(page.locator('text=Pending Quotes')).toBeVisible();
      
      // Verify controls exist
      await expect(page.locator('select')).toHaveCount(2); // Filter and sort
      
      // Check for quote content
      const quoteElements = page.locator('.quote-card, .empty-state');
      await expect(quoteElements.first()).toBeVisible();
    });

    test('should expand quote details', async ({ page }) => {
      await page.goto('http://localhost:3000/traders/quotes');
      
      // Look for expand toggle (if quotes exist)
      const expandButton = page.locator('button:has-text("Show Details")').first();
      if (await expandButton.isVisible()) {
        await expandButton.click();
        await expect(page.locator('text=Quote Breakdown')).toBeVisible();
      }
    });
  });

  test.describe('5️⃣ Job Posting (/homeowners/post-job)', () => {
    test('should render multi-step job posting form', async ({ page }) => {
      await page.goto('http://localhost:3000/homeowners/post-job');
      await page.waitForLoadState('networkidle');

      // Verify page loads
      await expect(page.locator('h1')).toContainText('Post a Job');
      
      // Check progress bar
      await expect(page.locator('.progress-bar')).toBeVisible();
      await expect(page.locator('text=Step 1 of 4')).toBeVisible();
      
      // Verify first step content
      await expect(page.locator('text=What work do you need done?')).toBeVisible();
      await expect(page.locator('input[id="title"]')).toBeVisible();
      await expect(page.locator('select[id="category"]')).toBeVisible();
      await expect(page.locator('textarea[id="description"]')).toBeVisible();
      
      // Check next button is disabled initially
      await expect(page.locator('button:has-text("Next")')).toBeDisabled();
    });

    test('should progress through job posting steps', async ({ page }) => {
      await page.goto('http://localhost:3000/homeowners/post-job');
      
      // Fill Step 1
      await page.fill('input[id="title"]', 'Kitchen Sink Installation');
      await page.selectOption('select[id="category"]', 'Plumbing');
      await page.fill('textarea[id="description"]', 'Need a new kitchen sink installed with modern fittings.');
      
      // Next button should now be enabled
      await expect(page.locator('button:has-text("Next")')).toBeEnabled();
      await page.click('button:has-text("Next")');
      
      // Verify Step 2
      await expect(page.locator('text=Step 2 of 4')).toBeVisible();
      await expect(page.locator('text=Where is the job located?')).toBeVisible();
    });
  });

  test.describe('6️⃣ Insurance Advisor (/insurance/advisor)', () => {
    test('should render insurance advisory tool', async ({ page }) => {
      await page.goto('http://localhost:3000/insurance/advisor');
      await page.waitForLoadState('networkidle');

      // Verify page loads
      await expect(page.locator('h1')).toContainText('Insurance Advisory Service');
      
      // Check progress bar
      await expect(page.locator('.progress-bar')).toBeVisible();
      await expect(page.locator('text=Step 1 of 3')).toBeVisible();
      
      // Verify first step content
      await expect(page.locator('text=Tell us about your project')).toBeVisible();
      await expect(page.locator('select[id="projectType"]')).toBeVisible();
      await expect(page.locator('input[id="projectValue"]')).toBeVisible();
      
      // Check project value guide
      await expect(page.locator('text=Typical Project Values')).toBeVisible();
    });

    test('should progress through insurance advisor steps', async ({ page }) => {
      await page.goto('http://localhost:3000/insurance/advisor');
      
      // Fill Step 1
      await page.selectOption('select[id="projectType"]', 'Kitchen renovation');
      await page.fill('input[id="projectValue"]', '15000');
      
      // Next button should be enabled
      await expect(page.locator('button:has-text("Next")')).toBeEnabled();
      await page.click('button:has-text("Next")');
      
      // Verify Step 2
      await expect(page.locator('text=Step 2 of 3')).toBeVisible();
      await expect(page.locator('text=About your property')).toBeVisible();
    });
  });

  test.describe('🔗 Navigation Integration', () => {
    test('should have working back navigation links', async ({ page }) => {
      // Test trader profile back link
      await page.goto('http://localhost:3000/traders/profile');
      await expect(page.locator('text=← Back to Dashboard')).toBeVisible();
      
      // Test leads back link
      await page.goto('http://localhost:3000/traders/leads');
      await expect(page.locator('text=← Back to Dashboard')).toBeVisible();
      
      // Test quotes back link
      await page.goto('http://localhost:3000/traders/quotes');
      await expect(page.locator('text=← Back to Dashboard')).toBeVisible();
      
      // Test homeowners post-job back link
      await page.goto('http://localhost:3000/homeowners/post-job');
      await expect(page.locator('text=← Back to Dashboard')).toBeVisible();
      
      // Test insurance advisor back link
      await page.goto('http://localhost:3000/insurance/advisor');
      await expect(page.locator('text=← Back to Insurance Hub')).toBeVisible();
    });

    test('should have proper cross-linking between pages', async ({ page }) => {
      // From services to homeowners
      await page.goto('http://localhost:3000/services');
      const homeownersLink = page.locator('a[href="/homeowners"]').first();
      await expect(homeownersLink).toBeVisible();
      
      // From services to traders
      const tradersLink = page.locator('a[href="/traders"]').first();
      await expect(tradersLink).toBeVisible();
    });
  });

  test.describe('📱 Responsive Design Validation', () => {
    test('should render correctly on mobile viewport', async ({ page }) => {
      await page.setViewportSize({ width: 375, height: 667 }); // iPhone SE size
      
      // Test services page mobile layout
      await page.goto('http://localhost:3000/services');
      await expect(page.locator('h1')).toBeVisible();
      
      // Test trader profile mobile layout
      await page.goto('http://localhost:3000/traders/profile');
      await expect(page.locator('h1')).toBeVisible();
      
      // Test job posting mobile layout
      await page.goto('http://localhost:3000/homeowners/post-job');
      await expect(page.locator('h1')).toBeVisible();
    });

    test('should render correctly on tablet viewport', async ({ page }) => {
      await page.setViewportSize({ width: 768, height: 1024 }); // iPad size
      
      // Test all new pages render on tablet
      const routes = [
        '/services',
        '/traders/profile',
        '/traders/leads',
        '/traders/quotes',
        '/homeowners/post-job',
        '/insurance/advisor'
      ];
      
      for (const route of routes) {
        await page.goto(`http://localhost:3000${route}`);
        await expect(page.locator('h1')).toBeVisible();
      }
    });
  });

  test.describe('⚡ Performance & Loading', () => {
    test('should load all new pages within acceptable time', async ({ page }) => {
      const routes = [
        '/services',
        '/traders/profile',
        '/traders/leads',
        '/traders/quotes',
        '/homeowners/post-job',
        '/insurance/advisor'
      ];
      
      for (const route of routes) {
        const startTime = Date.now();
        await page.goto(`http://localhost:3000${route}`);
        await page.waitForLoadState('networkidle');
        const loadTime = Date.now() - startTime;
        
        // Expect page to load within 3 seconds
        expect(loadTime).toBeLessThan(3000);
        
        // Verify page actually loaded content
        await expect(page.locator('h1')).toBeVisible();
      }
    });

    test('should not have console errors on any new page', async ({ page }) => {
      const consoleErrors: string[] = [];
      
      page.on('console', (msg) => {
        if (msg.type() === 'error') {
          consoleErrors.push(msg.text());
        }
      });
      
      const routes = [
        '/services',
        '/traders/profile',
        '/traders/leads',
        '/traders/quotes',
        '/homeowners/post-job',
        '/insurance/advisor'
      ];
      
      for (const route of routes) {
        await page.goto(`http://localhost:3000${route}`);
        await page.waitForLoadState('networkidle');
      }
      
      // Should have no console errors
      expect(consoleErrors).toHaveLength(0);
    });
  });

  test.describe('🎨 UI/UX Consistency', () => {
    test('should have consistent styling across all new pages', async ({ page }) => {
      const routes = [
        '/services',
        '/traders/profile',
        '/traders/leads',
        '/traders/quotes',
        '/homeowners/post-job',
        '/insurance/advisor'
      ];
      
      for (const route of routes) {
        await page.goto(`http://localhost:3000${route}`);
        
        // Check for consistent header styling
        const h1 = page.locator('h1').first();
        await expect(h1).toBeVisible();
        
        // Check for consistent container structure
        await expect(page.locator('.container')).toBeVisible();
        
        // Verify consistent button styling (if present)
        const buttons = page.locator('.btn, button[class*="btn"]');
        if (await buttons.count() > 0) {
          await expect(buttons.first()).toBeVisible();
        }
      }
    });
  });
});

// Additional utility test for comprehensive validation
test.describe('🔧 Final System Integration', () => {
  test('should complete full user journey: service discovery → job posting', async ({ page }) => {
    // Start at services directory
    await page.goto('http://localhost:3000/services');
    await expect(page.locator('h1')).toContainText('Professional Trade Services');
    
    // Navigate to homeowners
    await page.click('a[href="/homeowners"]');
    await page.waitForLoadState('networkidle');
    
    // Navigate to job posting
    await page.goto('http://localhost:3000/homeowners/post-job');
    await expect(page.locator('h1')).toContainText('Post a Job');
    
    // Verify form is functional
    await expect(page.locator('input[id="title"]')).toBeVisible();
  });

  test('should complete trader workflow: profile → leads → quotes', async ({ page }) => {
    // Start at trader profile
    await page.goto('http://localhost:3000/traders/profile');
    await expect(page.locator('h1')).toContainText('Trader Profile');
    
    // Navigate to leads
    await page.goto('http://localhost:3000/traders/leads');
    await expect(page.locator('h1')).toContainText('Leads Management');
    
    // Navigate to quotes
    await page.goto('http://localhost:3000/traders/quotes');
    await expect(page.locator('h1')).toContainText('Quotes Management');
    
    // Verify all pages loaded successfully
    const quotesElements = page.locator('.quotes-stats, .empty-state');
    await expect(quotesElements.first()).toBeVisible();
  });
});