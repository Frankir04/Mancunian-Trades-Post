/**
 * @jest-environment jsdom
 */

import { describe, expect, it, jest, beforeEach, afterEach } from '@jest/globals';

// Type-safe analytics module interface
interface AnalyticsModule {
  track: (event: string, props?: Record<string, any>) => void;
  instrumentClicks: (selector?: string) => void;
}

describe('Analytics', () => {
  let originalNodeEnv: string | undefined;
  let mockPlausible: jest.Mock;
  let analytics: AnalyticsModule;

  beforeEach(async () => {
    // Store original NODE_ENV
    originalNodeEnv = process.env.NODE_ENV;
    
    // Clear all mocks
    jest.clearAllMocks();
    
    // Create fresh plausible mock
    mockPlausible = jest.fn();
    
    // Set up plausible on window (JSDOM environment)
    Object.defineProperty(window, 'plausible', {
      value: mockPlausible,
      configurable: true,
      writable: true
    });
    
    // Mock console.debug
    global.console.debug = jest.fn();
    
    // Clear module cache and re-import analytics to ensure it picks up our mock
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
    
    // Clean up plausible
    delete (window as any).plausible;
  });

  describe('track() function', () => {
    it('should log to console in development environment', () => {
      // Set development environment
      const originalEnv = process.env;
      process.env = { ...originalEnv, NODE_ENV: 'development' };

      analytics.track('test_event', { foo: 'bar' });

      expect(console.debug).toHaveBeenCalledWith(
        '[analytics]',
        'test_event',
        { foo: 'bar' }
      );
      expect(mockPlausible).not.toHaveBeenCalled();

      // Restore environment
      process.env = originalEnv;
    });

    it('should use plausible in production environment', () => {
      // Mock process.env more directly
      const originalEnv = process.env;
      process.env = { ...originalEnv, NODE_ENV: 'production' };

      // Call track function
      analytics.track('test_event', { foo: 'bar' });

      // Verify plausible was called correctly
      expect(mockPlausible).toHaveBeenCalledWith('test_event', {
        props: { foo: 'bar' }
      });
      expect(mockPlausible).toHaveBeenCalledTimes(1);
      expect(console.debug).not.toHaveBeenCalled();

      // Restore environment
      process.env = originalEnv;
    });

    it('should handle missing plausible in production gracefully', () => {
      // Remove plausible from window
      delete (window as any).plausible;
      
      // Set production environment
      const originalEnv = process.env;
      process.env = { ...originalEnv, NODE_ENV: 'production' };

      // Should not throw error
      expect(() => {
        analytics.track('test_event', { foo: 'bar' });
      }).not.toThrow();

      // Restore environment
      process.env = originalEnv;
    });

    it('should handle empty props object', () => {
      // Mock process.env more directly
      const originalEnv = process.env;
      process.env = { ...originalEnv, NODE_ENV: 'production' };

      analytics.track('simple_event');

      expect(mockPlausible).toHaveBeenCalledWith('simple_event', {
        props: {}
      });

      // Restore environment
      process.env = originalEnv;
    });
  });

  describe('instrumentClicks() function', () => {
    beforeEach(() => {
      // Set development environment for click tests (using existing originalNodeEnv for restoration)
      const originalEnv = process.env;
      process.env = { ...originalEnv, NODE_ENV: 'development' };
      
      // Create test DOM elements
      document.body.innerHTML = `
        <div>
          <button data-analytics-id="test_button">Click Me</button>
          <a href="/test" data-analytics-id="test_link">Link</a>
          <div data-analytics-id="test_div">Div Element</div>
        </div>
      `;
    });

    afterEach(() => {
      // Clean up DOM
      document.body.innerHTML = '';
    });

    it('should track clicks on button elements with data-analytics-id', () => {
      analytics.instrumentClicks();

      const button = document.querySelector('[data-analytics-id="test_button"]');
      expect(button).not.toBeNull();

      button?.dispatchEvent(new MouseEvent('click', { bubbles: true }));

      const calls = (console.debug as jest.Mock).mock.calls;
      const clickCall = calls.find((call: any[]) => 
        call[1] === 'click' && call[2] && (call[2] as any).id === 'test_button'
      );
      expect(clickCall).toBeDefined();
      if (clickCall) {
        expect(clickCall[0]).toBe('[analytics]');
        expect(clickCall[1]).toBe('click');
        expect(clickCall[2]).toEqual({ id: 'test_button' });
      }
    });

    it('should track clicks on link elements with data-analytics-id', () => {
      analytics.instrumentClicks();

      const link = document.querySelector('[data-analytics-id="test_link"]');
      expect(link).not.toBeNull();

      link?.dispatchEvent(new MouseEvent('click', { bubbles: true }));

      const calls = (console.debug as jest.Mock).mock.calls;
      const clickCall = calls.find((call: any[]) => 
        call[1] === 'click' && call[2] && (call[2] as any).id === 'test_link'
      );
      expect(clickCall).toBeDefined();
      if (clickCall) {
        expect(clickCall[0]).toBe('[analytics]');
        expect(clickCall[1]).toBe('click');
        expect((clickCall[2] as any).id).toBe('test_link');
        expect((clickCall[2] as any).href).toMatch(/\/test$/);
      }
    });

    it('should track clicks on any element with data-analytics-id', () => {
      analytics.instrumentClicks();

      const div = document.querySelector('[data-analytics-id="test_div"]');
      expect(div).not.toBeNull();

      div?.dispatchEvent(new MouseEvent('click', { bubbles: true }));

      const calls = (console.debug as jest.Mock).mock.calls;
      const clickCall = calls.find((call: any[]) => 
        call[1] === 'click' && call[2] && (call[2] as any).id === 'test_div'
      );
      expect(clickCall).toBeDefined();
      if (clickCall) {
        expect(clickCall[0]).toBe('[analytics]');
        expect(clickCall[1]).toBe('click');
        expect(clickCall[2]).toEqual({ id: 'test_div' });
      }
    });

    it('should not track clicks on elements without data-analytics-id', () => {
      // Add element without analytics ID
      const normalButton = document.createElement('button');
      normalButton.textContent = 'Normal Button';
      document.body.appendChild(normalButton);

      analytics.instrumentClicks();

      const initialCallCount = (console.debug as jest.Mock).mock.calls.length;
      normalButton.dispatchEvent(new MouseEvent('click', { bubbles: true }));
      
      // Should not have added any new analytics calls
      expect((console.debug as jest.Mock).mock.calls.length).toBe(initialCallCount);
    });
  });
});