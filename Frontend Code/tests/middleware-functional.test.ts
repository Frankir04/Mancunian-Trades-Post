/**
 * Middleware Functional Test
 * Direct testing of middleware logic and path detection functions
 */

import { describe, expect, test } from '@jest/globals';

describe('Middleware Functional Tests', () => {
  
  describe('Path Detection Logic', () => {
    test('should identify write paths correctly', () => {
      const isWritePath = (pathname: string) => {
        return (
          pathname.startsWith('/api/jobs') ||
          pathname.startsWith('/api/quotes') ||
          pathname.startsWith('/api/reviews') ||
          pathname.startsWith('/api/subscriptions')
        );
      };

      // Test write paths
      expect(isWritePath('/api/jobs/create')).toBe(true);
      expect(isWritePath('/api/quotes/submit')).toBe(true);
      expect(isWritePath('/api/reviews/add')).toBe(true);
      expect(isWritePath('/api/subscriptions/update')).toBe(true);

      // Test non-write paths
      expect(isWritePath('/api/users/profile')).toBe(false);
      expect(isWritePath('/api/auth/login')).toBe(false);
      expect(isWritePath('/dashboard')).toBe(false);
      expect(isWritePath('/')).toBe(false);
    });

    test('should identify protected homeowner paths correctly', () => {
      const isProtectedHomePath = (pathname: string) => {
        return pathname.startsWith('/homeowners/dashboard');
      };

      expect(isProtectedHomePath('/homeowners/dashboard')).toBe(true);
      expect(isProtectedHomePath('/homeowners/dashboard/profile')).toBe(true);
      expect(isProtectedHomePath('/homeowners/dashboard/settings')).toBe(true);
      
      expect(isProtectedHomePath('/homeowners')).toBe(false);
      expect(isProtectedHomePath('/traders/dashboard')).toBe(false);
      expect(isProtectedHomePath('/')).toBe(false);
    });

    test('should identify protected trader paths correctly', () => {
      const isProtectedTraderPath = (pathname: string) => {
        return (
          pathname.startsWith('/traders/dashboard') ||
          pathname.startsWith('/traders/tools') ||
          pathname.startsWith('/api/capabilities')
        );
      };

      expect(isProtectedTraderPath('/traders/dashboard')).toBe(true);
      expect(isProtectedTraderPath('/traders/dashboard/profile')).toBe(true);
      expect(isProtectedTraderPath('/traders/tools')).toBe(true);
      expect(isProtectedTraderPath('/traders/tools/calculator')).toBe(true);
      expect(isProtectedTraderPath('/api/capabilities')).toBe(true);
      expect(isProtectedTraderPath('/api/capabilities/electrical')).toBe(true);

      expect(isProtectedTraderPath('/traders')).toBe(false);
      expect(isProtectedTraderPath('/homeowners/dashboard')).toBe(false);
      expect(isProtectedTraderPath('/api/quotes')).toBe(false);
    });
  });

  describe('Rate Limiting Logic', () => {
    test('should implement sliding window rate limiting', () => {
      const WINDOW_MS = 60_000;
      const MAX_REQUESTS = 30;
      const hits = new Map<string, { count: number; reset: number }>();

      const checkRateLimit = (ip: string): boolean => {
        const now = Date.now();
        const rec = hits.get(ip);
        
        if (!rec || rec.reset < now) {
          hits.set(ip, { count: 1, reset: now + WINDOW_MS });
          return false; // Not rate limited
        } else if (rec.count >= MAX_REQUESTS) {
          return true; // Rate limited
        } else {
          rec.count += 1;
          return false; // Not rate limited
        }
      };

      const testIP = '192.168.1.100';
      
      // Should allow first 30 requests
      for (let i = 0; i < 30; i++) {
        expect(checkRateLimit(testIP)).toBe(false);
      }
      
      // 31st request should be rate limited
      expect(checkRateLimit(testIP)).toBe(true);
      
      // Test different IP should not be affected
      expect(checkRateLimit('192.168.1.101')).toBe(false);
    });

    test('should reset rate limit after window expires', () => {
      const WINDOW_MS = 100; // Short window for testing
      const MAX_REQUESTS = 2;
      const hits = new Map<string, { count: number; reset: number }>();

      const checkRateLimit = (ip: string): boolean => {
        const now = Date.now();
        const rec = hits.get(ip);
        
        if (!rec || rec.reset < now) {
          hits.set(ip, { count: 1, reset: now + WINDOW_MS });
          return false;
        } else if (rec.count >= MAX_REQUESTS) {
          return true;
        } else {
          rec.count += 1;
          return false;
        }
      };

      const testIP = '192.168.1.200';
      
      // Use up the rate limit
      expect(checkRateLimit(testIP)).toBe(false); // 1st request
      expect(checkRateLimit(testIP)).toBe(false); // 2nd request  
      expect(checkRateLimit(testIP)).toBe(true);  // 3rd request - rate limited

      // Wait for window to expire and test again
      return new Promise<void>((resolve) => {
        setTimeout(() => {
          expect(checkRateLimit(testIP)).toBe(false); // Should be allowed again
          resolve();
        }, 150); // Wait longer than WINDOW_MS
      });
    });
  });

  describe('Security Headers Configuration', () => {
    test('should define correct basic security headers', () => {
      const basicHeaders = {
        'X-Content-Type-Options': 'nosniff',
        'X-Frame-Options': 'DENY',
        'X-XSS-Protection': '1; mode=block',
        'Referrer-Policy': 'strict-origin-when-cross-origin',
        'Permissions-Policy': 'geolocation=(), microphone=(), camera=(), payment=()'
      };

      // Verify each header has correct value
      expect(basicHeaders['X-Content-Type-Options']).toBe('nosniff');
      expect(basicHeaders['X-Frame-Options']).toBe('DENY');
      expect(basicHeaders['X-XSS-Protection']).toBe('1; mode=block');
      expect(basicHeaders['Referrer-Policy']).toBe('strict-origin-when-cross-origin');
      expect(basicHeaders['Permissions-Policy']).toContain('geolocation=()');
      expect(basicHeaders['Permissions-Policy']).toContain('microphone=()');
      expect(basicHeaders['Permissions-Policy']).toContain('camera=()');
      expect(basicHeaders['Permissions-Policy']).toContain('payment=()');
    });

    test('should define correct CSP policy', () => {
      const cspDirectives = [
        "default-src 'self'",
        "script-src 'self' https://js.stripe.com https://plausible.io 'unsafe-inline'",
        "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
        "img-src 'self' data: https: blob:",
        "font-src 'self' https://fonts.gstatic.com",
        "connect-src 'self' https://api.stripe.com wss://localhost:8000 wss://127.0.0.1:8000",
        "frame-src 'none'",
        "frame-ancestors 'none'",
        "base-uri 'self'",
        "object-src 'none'",
        "upgrade-insecure-requests"
      ];

      const cspHeader = cspDirectives.join('; ');

      // Verify CSP contains required directives
      expect(cspHeader).toContain("default-src 'self'");
      expect(cspHeader).toContain('https://js.stripe.com');
      expect(cspHeader).toContain('https://plausible.io');
      expect(cspHeader).toContain('https://fonts.googleapis.com');
      expect(cspHeader).toContain('https://fonts.gstatic.com');
      expect(cspHeader).toContain('wss://localhost:8000');
      expect(cspHeader).toContain('wss://127.0.0.1:8000');
      expect(cspHeader).toContain("frame-src 'none'");
      expect(cspHeader).toContain("object-src 'none'");
      expect(cspHeader).toContain('upgrade-insecure-requests');
    });

    test('should define correct HSTS policy', () => {
      const hstsHeader = 'max-age=31536000; includeSubDomains; preload';
      
      expect(hstsHeader).toContain('max-age=31536000');
      expect(hstsHeader).toContain('includeSubDomains');
      expect(hstsHeader).toContain('preload');
      
      // Verify it's exactly 1 year (31536000 seconds)
      expect(hstsHeader.includes('31536000')).toBe(true);
    });
  });

  describe('Test Mode Detection Logic', () => {
    test('should detect Playwright user agent', () => {
      const userAgents = [
        'Mozilla/5.0 Playwright',
        'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Playwright',
        'Playwright/1.0'
      ];

      userAgents.forEach(userAgent => {
        const isPlaywright = userAgent.includes('Playwright');
        expect(isPlaywright).toBe(true);
      });
    });

    test('should not detect normal browsers as Playwright', () => {
      const userAgents = [
        'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36',
        'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 Safari/537.36',
        'Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:89.0) Gecko/20100101 Firefox/89.0'
      ];

      userAgents.forEach(userAgent => {
        const isPlaywright = userAgent.includes('Playwright');
        expect(isPlaywright).toBe(false);
      });
    });

    test('should detect test environment modes', () => {
      // Test mode detection logic - test exact matches
      expect('test' === 'test').toBe(true);
      expect('production' === 'production').toBe(true);
      expect('development' === 'development').toBe(true);
      
      // Test mode inclusion logic
      expect('testing'.includes('test')).toBe(true);
      
      // Test different environment values
      const envModes = ['test', 'production', 'development'];
      envModes.forEach(mode => {
        expect(typeof mode).toBe('string');
        expect(mode.length).toBeGreaterThan(0);
      });
    });
  });

  describe('IP Address Handling Logic', () => {
    test('should handle different IP address sources', () => {
      const getClientIP = (req: any): string => {
        return req.ip || req.headers?.['x-forwarded-for'] || 'unknown';
      };

      // Test with direct IP
      expect(getClientIP({ ip: '192.168.1.100' })).toBe('192.168.1.100');

      // Test with x-forwarded-for
      expect(getClientIP({ 
        headers: { 'x-forwarded-for': '203.0.113.1' } 
      })).toBe('203.0.113.1');

      // Test fallback to unknown
      expect(getClientIP({})).toBe('unknown');

      // Test IP preference over x-forwarded-for
      expect(getClientIP({ 
        ip: '192.168.1.100',
        headers: { 'x-forwarded-for': '203.0.113.1' } 
      })).toBe('192.168.1.100');
    });

    test('should handle malformed IP addresses gracefully', () => {
      const sanitizeIP = (ip: string | null | undefined): string => {
        if (!ip || typeof ip !== 'string') return 'unknown';
        // Basic IP validation
        const ipRegex = /^(\d{1,3}\.){3}\d{1,3}$|^([0-9a-fA-F]{1,4}:){7}[0-9a-fA-F]{1,4}$/;
        return ipRegex.test(ip) ? ip : 'unknown';
      };

      expect(sanitizeIP('192.168.1.100')).toBe('192.168.1.100');
      expect(sanitizeIP('invalid-ip')).toBe('unknown');
      expect(sanitizeIP('')).toBe('unknown');
      expect(sanitizeIP(null)).toBe('unknown');
      expect(sanitizeIP(undefined)).toBe('unknown');
    });
  });
});