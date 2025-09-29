/**
 * @jest-environment jsdom
 */

import { describe, expect, it, jest, beforeEach, afterEach, beforeAll } from '@jest/globals';

// Type-safe analytics module interface
interface AnalyticsModule {
  track: (event: string, props?: Record<string, any>) => void;
  instrumentClicks: (selector?: string) => void;
}

interface MockPlausible extends jest.Mock {
  (event: string, options?: { props?: Record<string, any>; u?: string }): void;
}

describe('Analytics Module', () => {
  let originalNodeEnv: string | undefined;
  let mockPlausible: MockPlausible;
  let analytics: AnalyticsModule;
  let envCleanupFunctions: Array<() => void> = [];

  // Helper function for consistent environment setup
  const setupTestEnvironment = (nodeEnv: 'development' | 'production' | 'test'): (() => void) => {
    const originalEnv = process.env;
    process.env = { ...originalEnv, NODE_ENV: nodeEnv };
    return () => { process.env = originalEnv; };
  };

  // Helper function for safe DOM element creation
  const createSafeTestElement = (
    tag: string, 
    attributes: Record<string, string>
  ): HTMLElement => {
    const element = document.createElement(tag);
    Object.entries(attributes).forEach(([key, value]) => {
      // Sanitize attribute values to prevent XSS in tests
      const sanitized = value.replace(/[<>"'&]/g, (char) => {
        const entities: Record<string, string> = {
          '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#x27;', '&': '&amp;'
        };
        return entities[char] || char;
      });
      element.setAttribute(key, sanitized);
    });
    return element;
  };

  beforeAll(() => {
    // Set test timeout for all tests in this suite
    jest.setTimeout(5000);
  });

  beforeEach(async () => {
    // Store original NODE_ENV
    originalNodeEnv = process.env.NODE_ENV;
    
    // Clear all mocks and cleanup functions
    jest.clearAllMocks();
    envCleanupFunctions.forEach(cleanup => cleanup());
    envCleanupFunctions = [];
    
    // Create fresh plausible mock with proper typing
    mockPlausible = jest.fn() as MockPlausible;
    
    // Set up plausible on window (JSDOM environment)
    Object.defineProperty(window, 'plausible', {
      value: mockPlausible,
      configurable: true,
      writable: true
    });
    
    // Mock console.debug with proper type
    const originalConsoleDebug = console.debug;
    global.console.debug = jest.fn();
    
    // Store cleanup for console
    envCleanupFunctions.push(() => {
      global.console.debug = originalConsoleDebug;
    });
    
    // Clear module cache and re-import analytics
    jest.resetModules();
    analytics = await import('../../src/lib/analytics') as AnalyticsModule;
  });

  afterEach(() => {
    // Restore original NODE_ENV
    if (originalNodeEnv !== undefined) {
      Object.defineProperty(process.env, 'NODE_ENV', {
        value: originalNodeEnv,
        configurable: true,
        writable: true
      });
    }
    
    // Execute all cleanup functions
    envCleanupFunctions.forEach(cleanup => cleanup());
    envCleanupFunctions = [];
    
    // Clean up DOM
    document.body.innerHTML = '';
    
    // Clean up plausible
    delete (window as any).plausible;
  });

  describe('track() function', () => {
    it('should log to console in development environment', () => {
      const cleanup = setupTestEnvironment('development');
      envCleanupFunctions.push(cleanup);

      analytics.track('test_event', { foo: 'bar' });

      expect(console.debug).toHaveBeenCalledWith(
        '[analytics]',
        'test_event',
        { foo: 'bar' }
      );
      expect(mockPlausible).not.toHaveBeenCalled();
    });

    it('should use plausible in production environment', () => {
      const cleanup = setupTestEnvironment('production');
      envCleanupFunctions.push(cleanup);

      analytics.track('test_event', { foo: 'bar' });

      expect(mockPlausible).toHaveBeenCalledWith('test_event', {
        props: { foo: 'bar' }
      });
      expect(mockPlausible).toHaveBeenCalledTimes(1);
      expect(console.debug).not.toHaveBeenCalled();
    });

    it('should handle missing plausible in production gracefully', () => {
      // Remove plausible from window
      delete (window as any).plausible;
      
      const cleanup = setupTestEnvironment('production');
      envCleanupFunctions.push(cleanup);

      expect(() => {
        analytics.track('test_event', { foo: 'bar' });
      }).not.toThrow();
    });

    it('should handle empty props object correctly', () => {
      const cleanup = setupTestEnvironment('production');
      envCleanupFunctions.push(cleanup);

      analytics.track('simple_event');

      expect(mockPlausible).toHaveBeenCalledWith('simple_event', {
        props: {}
      });
    });

    // Additional edge case tests
    it('should handle null props gracefully', () => {
      const cleanup = setupTestEnvironment('production');
      envCleanupFunctions.push(cleanup);

      expect(() => {
        analytics.track('test_event', null as any);
      }).not.toThrow();
    });

    it('should handle empty event names', () => {
      const cleanup = setupTestEnvironment('production');
      envCleanupFunctions.push(cleanup);

      expect(() => {
        analytics.track('');
      }).not.toThrow();
    });

    it('should handle plausible errors gracefully', () => {
      const cleanup = setupTestEnvironment('production');
      envCleanupFunctions.push(cleanup);

      // Mock console.warn to capture error handling
      const originalWarn = console.warn;
      global.console.warn = jest.fn();
      envCleanupFunctions.push(() => { global.console.warn = originalWarn; });

      mockPlausible.mockImplementation(() => {
        throw new Error('Network error');
      });
      
      expect(() => {
        analytics.track('test_event', { foo: 'bar' });
      }).not.toThrow();

      // Should log warning but not throw
      expect(console.warn).toHaveBeenCalledWith(
        '[analytics] Error tracking event:', 
        expect.any(Error)
      );
    });

    it('should handle rapid successive calls efficiently', () => {
      const cleanup = setupTestEnvironment('development');
      envCleanupFunctions.push(cleanup);

      const startTime = performance.now();
      
      for (let i = 0; i < 100; i++) {
        analytics.track(`event_${i}`, { index: i });
      }
      
      const endTime = performance.now();
      expect(endTime - startTime).toBeLessThan(50); // Should complete quickly
      expect(console.debug).toHaveBeenCalledTimes(100);
    });
  });

  describe('instrumentClicks() function', () => {
    beforeEach(() => {
      const cleanup = setupTestEnvironment('development');
      envCleanupFunctions.push(cleanup);
      
      // Create safe test DOM elements
      const container = document.createElement('div');
      container.appendChild(
        createSafeTestElement('button', {
          'data-analytics-id': 'test_button'
        })
      );
      const linkElement = createSafeTestElement('a', {
        'data-analytics-id': 'test_link'
      });
      // Set href without triggering JSDOM navigation
      Object.defineProperty(linkElement, 'href', {
        value: 'http://localhost/test',
        writable: true
      });
      container.appendChild(linkElement);
      container.appendChild(
        createSafeTestElement('div', {
          'data-analytics-id': 'test_div'
        })
      );
      
      document.body.appendChild(container);
    });

    const findAnalyticsCall = (calls: any[][], eventType: string, id: string) => {
      return calls.find((call: any[]) => 
        call[1] === eventType && 
        call[2] && 
        (call[2] as any).id === id
      );
    };

    it('should track clicks on button elements with data-analytics-id', async () => {
      analytics.instrumentClicks();

      const button = document.querySelector('[data-analytics-id="test_button"]');
      expect(button).not.toBeNull();

      button!.dispatchEvent(new MouseEvent('click', { bubbles: true }));

      // Allow event to propagate
      await new Promise(resolve => setTimeout(resolve, 0));

      const calls = (console.debug as jest.Mock).mock.calls;
      const clickCall = findAnalyticsCall(calls, 'click', 'test_button');
      
      expect(clickCall).toBeDefined();
      if (clickCall) {
        expect(clickCall[0]).toBe('[analytics]');
        expect(clickCall[1]).toBe('click');
        expect(clickCall[2]).toEqual({ id: 'test_button' });
      }
    });

    it('should track clicks on link elements with href', async () => {
      analytics.instrumentClicks();

      const link = document.querySelector('[data-analytics-id="test_link"]');
      expect(link).not.toBeNull();

      link!.dispatchEvent(new MouseEvent('click', { bubbles: true }));

      // Allow event to propagate
      await new Promise(resolve => setTimeout(resolve, 0));

      const calls = (console.debug as jest.Mock).mock.calls;
      const clickCall = findAnalyticsCall(calls, 'click', 'test_link');
      
      expect(clickCall).toBeDefined();
      if (clickCall) {
        expect(clickCall[0]).toBe('[analytics]');
        expect(clickCall[1]).toBe('click');
        expect((clickCall[2] as any).id).toBe('test_link');
        expect((clickCall[2] as any).href).toBe('http://localhost/test');
      }
    });

    it('should track clicks on div elements', async () => {
      analytics.instrumentClicks();

      const div = document.querySelector('[data-analytics-id="test_div"]');
      expect(div).not.toBeNull();

      div!.dispatchEvent(new MouseEvent('click', { bubbles: true }));

      // Allow event to propagate
      await new Promise(resolve => setTimeout(resolve, 0));

      const calls = (console.debug as jest.Mock).mock.calls;
      const clickCall = findAnalyticsCall(calls, 'click', 'test_div');
      
      expect(clickCall).toBeDefined();
      if (clickCall) {
        expect(clickCall[0]).toBe('[analytics]');
        expect(clickCall[1]).toBe('click');
        expect(clickCall[2]).toEqual({ id: 'test_div' });
      }
    });

    it('should not track clicks on elements without data-analytics-id', async () => {
      const normalButton = document.createElement('button');
      normalButton.textContent = 'Normal Button';
      document.body.appendChild(normalButton);

      analytics.instrumentClicks();

      const initialCallCount = (console.debug as jest.Mock).mock.calls.length;
      normalButton.dispatchEvent(new MouseEvent('click', { bubbles: true }));
      
      // Allow event to propagate
      await new Promise(resolve => setTimeout(resolve, 0));

      expect((console.debug as jest.Mock).mock.calls.length).toBe(initialCallCount);
    });

    it('should handle DOM errors gracefully', () => {
      // Test with corrupted DOM
      document.body.innerHTML = '<button>Invalid</button>';
      
      expect(() => {
        analytics.instrumentClicks();
      }).not.toThrow();
    });

    it('should work with custom selectors', async () => {
      const customElement = createSafeTestElement('span', {
        'data-custom-track': 'custom_element'
      });
      document.body.appendChild(customElement);

      analytics.instrumentClicks('[data-custom-track]');

      customElement.dispatchEvent(new MouseEvent('click', { bubbles: true }));

      // Allow event to propagate
      await new Promise(resolve => setTimeout(resolve, 0));

      const calls = (console.debug as jest.Mock).mock.calls;
      const clickCall = calls.find((call: any[]) => 
        call[1] === 'click' && 
        call[2] && 
        (call[2] as any).id === 'unknown' // Should default to 'unknown' for non-analytics-id
      );
      
      expect(clickCall).toBeDefined();
    });
  });

  describe('Server-side rendering compatibility', () => {
    it('should handle undefined window gracefully', () => {
      // Temporarily remove window
      const originalWindow = (global as any).window;
      delete (global as any).window;

      expect(() => {
        analytics.instrumentClicks();
      }).not.toThrow();

      // Restore window
      (global as any).window = originalWindow;
    });
  });
});