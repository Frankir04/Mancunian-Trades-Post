// DOM environment specific setup
import '@testing-library/jest-dom';

// Add fetch API polyfills for JSDOM environment
if (typeof global.Request === 'undefined') {
  global.Request = class MockRequest {
    constructor(public url: string, public init?: RequestInit) {}
  } as any;
}

if (typeof global.Response === 'undefined') {
  global.Response = class MockResponse {
    constructor(public body?: BodyInit, public init?: ResponseInit) {}
    static json(data: any) {
      return new MockResponse(JSON.stringify(data), {
        headers: { 'Content-Type': 'application/json' }
      });
    }
  } as any;
}

// Ensure JSDOM has proper globals
if (typeof window !== 'undefined') {
  // Mock plausible analytics safely
  if (!(window as any).plausible) {
    (window as any).plausible = jest.fn();
  }

  // Mock location for navigation testing safely
  const currentLocation = window.location;
  if (!currentLocation || typeof currentLocation !== 'object') {
    delete (window as any).location;
    (window as any).location = {
      href: 'http://localhost:3000',
      pathname: '/',
      search: '',
      hash: ''
    };
  }
}

// Mock console methods
const originalConsole = { ...console };
global.console = {
  ...console,
  // Keep original error for debugging
  error: originalConsole.error,
  // Mock others for testing
  debug: jest.fn(),
  log: jest.fn(),
  warn: jest.fn(),
  info: jest.fn()
};

// Mock environment variables
process.env.NEXT_PUBLIC_SITE_URL = 'http://localhost:3000';
Object.defineProperty(process.env, 'NODE_ENV', {
  value: 'test',
  configurable: true,
  writable: true
});