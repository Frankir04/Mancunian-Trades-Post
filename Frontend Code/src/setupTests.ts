import '@testing-library/jest-dom';

// Extend global types for test environment
declare global {
  var plausible: jest.Mock | undefined;
}

// Mock window.plausible for all tests
globalThis.plausible = jest.fn();

// Mock console methods globally to reduce noise in tests
global.console = {
  ...console,
  // Uncomment to silence console logs during tests
  // log: jest.fn(),
  // debug: jest.fn(),
  // info: jest.fn(),
  warn: jest.fn(),
  error: jest.fn(),
};