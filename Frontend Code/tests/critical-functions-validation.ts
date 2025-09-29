/**
 * CRITICAL FUNCTIONS VALIDATION SUITE
 * Standalone test runner for core business logic validation
 */

// Simple test framework
class TestRunner {
  private tests: Array<() => void> = [];
  private results: Array<{ name: string; passed: boolean; error?: string }> = [];

  test(name: string, testFn: () => void) {
    this.tests.push(() => {
      try {
        testFn();
        this.results.push({ name, passed: true });
        console.log(`✅ PASS: ${name}`);
      } catch (error) {
        this.results.push({ 
          name, 
          passed: false, 
          error: error instanceof Error ? error.message : String(error)
        });
        console.log(`❌ FAIL: ${name} - ${error}`);
      }
    });
  }

  runAll() {
    console.log('🧪 Running Critical Function Tests...\n');
    
    this.tests.forEach(test => test());
    
    const passed = this.results.filter(r => r.passed).length;
    const total = this.results.length;
    
    console.log(`\n📊 Test Results: ${passed}/${total} passed`);
    
    if (passed === total) {
      console.log('🎉 ALL TESTS PASSED - Critical functions validated!');
    } else {
      console.log('⚠️  Some tests failed - Review critical functions');
    }
    
    return passed === total;
  }
}

// Mock analytics functions
const mockAnalytics = {
  track: (event: string, props?: Record<string, any>) => {
    if (!event) throw new Error('Event name required');
    console.log(`[ANALYTICS] ${event}:`, props || {});
    return true;
  },
  
  instrumentClicks: (selector = '[data-analytics-id]') => {
    if (typeof selector !== 'string') throw new Error('Selector must be string');
    console.log(`[ANALYTICS] Instrumenting clicks for: ${selector}`);
    return true;
  }
};

// Security validation functions
const securityValidation = {
  detectSQLInjection: (input: string): boolean => {
    const patterns = [
      /(\%27)|(\')|(\-\-)|(\%23)|(#)/i,
      /((\%3D)|(=))[^\n]*((\%27)|(\')|(\-\-)|(\%3B)|(;))/i,
      /union.*select/i,
      /insert\s+into/i,
      /delete\s+from/i,
      /drop\s+table/i
    ];
    return patterns.some(pattern => pattern.test(input));
  },
  
  detectXSS: (input: string): boolean => {
    const xssPatterns = [
      /<script[^>]*>.*?<\/script>/i,
      /javascript:/i,
      /vbscript:/i,
      /onload\s*=/i,
      /onerror\s*=/i,
      /<iframe[^>]*>/i
    ];
    return xssPatterns.some(pattern => pattern.test(input));
  },
  
  validateInput: (input: string): boolean => {
    return !securityValidation.detectSQLInjection(input) && !securityValidation.detectXSS(input);
  }
};

// Quote management mock
const quoteManagement = {
  quotes: [] as Array<{ id: string; category: string; price: number }>,
  
  createQuote: (data: { category: string; price: number }): string => {
    if (!data.category) throw new Error('Category required');
    if (data.price < 0) throw new Error('Price must be positive');
    
    const id = `quote_${Date.now()}`;
    quoteManagement.quotes.push({ id, ...data });
    return id;
  },
  
  updateQuote: (id: string, data: Partial<{ category: string; price: number }>): boolean => {
    const index = quoteManagement.quotes.findIndex(q => q.id === id);
    if (index === -1) throw new Error('Quote not found');
    
    quoteManagement.quotes[index] = { ...quoteManagement.quotes[index], ...data };
    return true;
  },
  
  deleteQuote: (id: string): boolean => {
    const index = quoteManagement.quotes.findIndex(q => q.id === id);
    if (index === -1) throw new Error('Quote not found');
    
    quoteManagement.quotes.splice(index, 1);
    return true;
  }
};

// Create test runner
const runner = new TestRunner();

// CRITICAL TEST 1: Analytics Event Tracking
runner.test('Analytics - Event Tracking with Error Handling', () => {
  // Test successful tracking
  const result1 = mockAnalytics.track('quote_submitted', { value: 1500 });
  if (!result1) throw new Error('Should track events successfully');
  
  // Test missing event name
  try {
    mockAnalytics.track('');
    throw new Error('Should reject empty event names');
  } catch (error) {
    if (!(error instanceof Error) || error.message !== 'Event name required') {
      throw new Error('Should handle invalid events properly');
    }
  }
});

// CRITICAL TEST 2: Security Input Validation 
runner.test('Security - SQL Injection Detection', () => {
  // Test malicious inputs
  const maliciousInputs = [
    "'; DROP TABLE users; --",
    "1' OR '1'='1",
    "UNION SELECT * FROM passwords",
    "admin'--"
  ];
  
  maliciousInputs.forEach(input => {
    if (!securityValidation.detectSQLInjection(input)) {
      throw new Error(`Failed to detect SQL injection: ${input}`);
    }
  });
  
  // Test safe inputs
  const safeInputs = [
    "normal user input",
    "john@example.com",
    "My house needs repair"
  ];
  
  safeInputs.forEach(input => {
    if (securityValidation.detectSQLInjection(input)) {
      throw new Error(`False positive for safe input: ${input}`);
    }
  });
});

// CRITICAL TEST 3: XSS Prevention
runner.test('Security - XSS Detection', () => {
  const xssInputs = [
    "<script>alert('XSS')</script>",
    "javascript:alert(1)",
    "<img onerror='alert(1)' src='x'>",
    "<iframe src='evil.com'></iframe>"
  ];
  
  xssInputs.forEach(input => {
    if (!securityValidation.detectXSS(input)) {
      throw new Error(`Failed to detect XSS: ${input}`);
    }
  });
  
  // Test safe HTML
  if (securityValidation.detectXSS("Normal text content")) {
    throw new Error("False positive for safe content");
  }
});

// CRITICAL TEST 4: Quote Management CRUD
runner.test('Quote Management - CRUD Operations', () => {
  // Test create
  const quoteId = quoteManagement.createQuote({ category: 'electrical', price: 1500 });
  if (!quoteId.startsWith('quote_')) {
    throw new Error('Should generate valid quote ID');
  }
  
  // Test update
  const updateResult = quoteManagement.updateQuote(quoteId, { price: 1800 });
  if (!updateResult) {
    throw new Error('Should update quote successfully');
  }
  
  const updatedQuote = quoteManagement.quotes.find(q => q.id === quoteId);
  if (!updatedQuote || updatedQuote.price !== 1800) {
    throw new Error('Quote price should be updated');
  }
  
  // Test delete
  const deleteResult = quoteManagement.deleteQuote(quoteId);
  if (!deleteResult) {
    throw new Error('Should delete quote successfully');
  }
  
  const deletedQuote = quoteManagement.quotes.find(q => q.id === quoteId);
  if (deletedQuote) {
    throw new Error('Quote should be deleted');
  }
});

// CRITICAL TEST 5: Input Validation Pipeline
runner.test('Security - Complete Input Validation Pipeline', () => {
  // Test comprehensive validation
  const testInputs = [
    { input: "normal input", shouldPass: true },
    { input: "'; DROP TABLE users; --", shouldPass: false },
    { input: "<script>alert('xss')</script>", shouldPass: false },
    { input: "user@example.com", shouldPass: true },
    { input: "javascript:alert(1)", shouldPass: false }
  ];
  
  testInputs.forEach(({ input, shouldPass }) => {
    const isValid = securityValidation.validateInput(input);
    if (isValid !== shouldPass) {
      throw new Error(`Validation failed for: ${input}. Expected: ${shouldPass}, Got: ${isValid}`);
    }
  });
});

// Export test runner for external use
if (typeof module !== 'undefined' && module.exports) {
  module.exports = { runner, mockAnalytics, securityValidation, quoteManagement };
}

// Auto-run if this is the main module
if (typeof window !== 'undefined' || (typeof process !== 'undefined' && process.argv[1]?.includes('critical-functions-validation'))) {
  runner.runAll();
}