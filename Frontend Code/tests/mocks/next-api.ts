// Define Request/Response before they're used by next/server
import { MockRequest, MockResponse } from '../setup-polyfills';
// Ensure Request is available globally
Object.defineProperty(global, 'Request', { value: MockRequest, configurable: true });
Object.defineProperty(globalThis, 'Request', { value: MockRequest, configurable: true });

const mockNext = () => {
  const mockRequest = (url: string, init?: any) => ({
    ...new MockRequest(url, init),
    cookies: {
      get: jest.fn(key => ({ name: key, value: init?.cookies?.[key] }))
    }
  });
  
  const mockResponse = {
    json: jest.fn((data: any, init?: any) => ({
      ...new MockResponse(data, init),
      data,
      status: init?.status || 200,
      headers: new Map()
    }))
  };

  return {
    NextRequest: mockRequest,
    NextResponse: mockResponse,
    userAgent: jest.fn(),
    cookies: jest.fn()
  };
};

jest.mock('next/server', () => mockNext());

export { NextResponse } from 'next/server';