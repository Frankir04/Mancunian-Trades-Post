import '@testing-library/jest-dom';

// Ensure environment variables are set for tests
process.env.NEXT_PUBLIC_SITE_URL = 'http://localhost:3000';

// Web globals are already set up in polyfills.ts

// Mock console methods
global.console = {
  ...console,
  // debug is used by analytics in dev
  debug: jest.fn(),
  // Keep native behaviour for other methods
  log: console.log,
  error: console.error,
  warn: console.warn,
};

// Mock NextResponse
jest.mock('next/server', () => ({
  NextResponse: {
    json: jest.fn((data, init) => ({
      status: init?.status || 200,
      data,
      headers: new Map(),
      json: async () => data
    }))
  }
}));
