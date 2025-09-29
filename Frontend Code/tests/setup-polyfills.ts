// Must be run before any imports happen
export class MockRequest {
  url: string;
  method: string;
  private _headers: Map<string, string>;
  body: any;

  constructor(url: string, init?: RequestInit) {
    this.url = url;
    this.method = init?.method || 'GET';
    this._headers = new Map();
    
    // Handle headers properly
    if (init?.headers) {
      if (init.headers instanceof Headers) {
        init.headers.forEach((value, key) => {
          this._headers.set(key.toLowerCase(), value);
        });
      } else if (Array.isArray(init.headers)) {
        init.headers.forEach(([key, value]) => {
          this._headers.set(key.toLowerCase(), value);
        });
      } else {
        Object.entries(init.headers).forEach(([key, value]) => {
          this._headers.set(key.toLowerCase(), value);
        });
      }
    }
    
    this.body = init?.body;
  }

  // Add headers.get method that the login route uses
  get headers() {
    return {
      get: (name: string) => this._headers.get(name.toLowerCase()),
      has: (name: string) => this._headers.has(name.toLowerCase()),
      forEach: (callback: (value: string, key: string) => void) => {
        this._headers.forEach(callback);
      }
    };
  }

  async json() {
    if (typeof this.body === 'string') {
      return JSON.parse(this.body);
    }
    return this.body;
  }

  async text() {
    if (typeof this.body === 'string') {
      return this.body;
    }
    return JSON.stringify(this.body);
  }
}

export class MockResponse {
  body: any;
  status: number;
  headers: Map<string, string>;
  ok: boolean;

  constructor(body: any, init?: ResponseInit) {
    this.body = body;
    this.status = init?.status || 200;
    this.headers = new Map(init?.headers ? Object.entries(init.headers) : []);
    this.ok = this.status >= 200 && this.status < 300;
  }

  async json() {
    if (typeof this.body === 'string') {
      return JSON.parse(this.body);
    }
    return this.body;
  }

  static json(data: any, init?: ResponseInit) {
    return new MockResponse(data, init);
  }
}

export class MockHeaders {
  private headers: Map<string, string>;

  constructor(init?: HeadersInit) {
    this.headers = new Map();
    if (init) {
      if (init instanceof Array) {
        init.forEach(([key, value]) => this.headers.set(key, value));
      } else if (init instanceof Map) {
        init.forEach((value, key) => this.headers.set(key, value));
      } else {
        Object.entries(init).forEach(([key, value]) => this.headers.set(key, value));
      }
    }
  }

  append(key: string, value: string) {
    this.headers.set(key, value);
  }

  delete(key: string) {
    this.headers.delete(key);
  }

  get(key: string) {
    return this.headers.get(key) || null;
  }

  has(key: string) {
    return this.headers.has(key);
  }

  set(key: string, value: string) {
    this.headers.set(key, value);
  }

  forEach(callback: (value: string, key: string) => void) {
    this.headers.forEach((value, key) => callback(value, key));
  }
}

// Ensure globals are set before any imports
if (!globalThis.Request || process.env.NODE_ENV === 'test') {
  Object.defineProperty(globalThis, 'Request', {
    value: MockRequest,
    writable: true,
    configurable: true
  });
}

if (!globalThis.Response || process.env.NODE_ENV === 'test') {
  Object.defineProperty(globalThis, 'Response', {
    value: MockResponse,
    writable: true,
    configurable: true
  });
}

if (!globalThis.Headers || process.env.NODE_ENV === 'test') {
  Object.defineProperty(globalThis, 'Headers', {
    value: MockHeaders,
    writable: true,
    configurable: true
  });
}

// Also set on global for Node environment
Object.assign(global, {
  Request: globalThis.Request,
  Response: globalThis.Response,
  Headers: globalThis.Headers
});