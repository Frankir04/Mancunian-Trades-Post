import { MockRequest, MockResponse } from '../setup-polyfills';

// Define mock cookie implementation
const cookieStore = new Map<string, string>();

const cookieMethods = {
  get: (name: string) => cookieStore.get(name),
  getAll: () => Array.from(cookieStore.entries()).map(([name, value]) => ({ name, value })),
  set: (name: string, value: string) => cookieStore.set(name, value),
  delete: (name: string) => cookieStore.delete(name),
  has: (name: string) => cookieStore.has(name),
  clear: () => cookieStore.clear(),
};

// Mock NextRequest class
export class NextRequest extends MockRequest {
  cookies: typeof cookieMethods;
  ip: string;
  nextUrl: URL;

  constructor(url: string, init?: RequestInit) {
    super(url, init);
    this.cookies = cookieMethods;
    this.ip = '127.0.0.1';
    this.nextUrl = new URL(url);
  }
}

// Mock NextResponse class
export class NextResponse extends MockResponse {
  static json(data: any, init?: ResponseInit) {
    const response = new NextResponse(JSON.stringify(data), {
      ...init,
      headers: {
        'Content-Type': 'application/json',
        ...(init?.headers || {})
      }
    });
    return response;
  }

  static redirect(url: string | URL, init?: ResponseInit) {
    return new NextResponse(null, {
      ...init,
      status: 302,
      headers: {
        Location: url.toString(),
        ...(init?.headers || {})
      }
    });
  }

  static next() {
    return new NextResponse(null, { status: 200 });
  }

  static rewrite(url: string | URL) {
    return new NextResponse(null, {
      status: 200,
      headers: {
        'x-middleware-rewrite': url.toString()
      }
    });
  }
}

// Create mock request factory
export function createMockRequest(url: string, init: RequestInit = {}) {
  const req = new NextRequest(url, init);
  return req;
}

// Mock Next.js Response with cookie support
export const mockNextResponse = {
  json: (data: any, init: any = {}) => {
    const resp = new MockResponse(JSON.stringify(data), init);
    resp.headers.set('Content-Type', 'application/json');
    return resp;
  },
  redirect: (url: string | URL) => {
    const resp = new MockResponse(null, { status: 302 });
    resp.headers.set('Location', url.toString());
    return resp;
  },
  next: () => new MockResponse(null),
  rewrite: (url: string | URL) => {
    const resp = new MockResponse(null, { status: 200 });
    resp.headers.set('x-middleware-rewrite', url.toString());
    return resp;
  },
  cookies: cookieMethods
};

// Export cookies helper for testing
export const testCookies = {
  ...cookieMethods,
  _store: cookieStore,
  _reset: () => cookieStore.clear()
};

// Default exports for better compatibility
export default {
  NextRequest,
  NextResponse,
  createMockRequest,
  mockNextResponse,
  testCookies
};