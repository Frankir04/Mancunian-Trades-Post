/// <reference types="jest" />
import { describe, it, expect } from '@jest/globals';
import { POST as quotesPOST } from '../../src/app/api/quotes/route';

// Simple mock request class for testing
class MockNextRequest {
  url: string;
  method: string;
  private _headers: Map<string, string>;
  private _body: string;
  cookies: any = {};
  ip: string = '127.0.0.1';
  nextUrl: URL;

  constructor(url: string, init?: RequestInit) {
    this.url = url;
    this.method = init?.method || 'GET';
    this._headers = new Map();
    this.nextUrl = new URL(url);
    this._body = init?.body as string || '';
    
    // Handle headers
    if (init?.headers) {
      Object.entries(init.headers).forEach(([key, value]) => {
        this._headers.set(key.toLowerCase(), value);
      });
    }
  }

  get(name: string) {
    return this._headers.get(name.toLowerCase());
  }

  // Mock headers property with required methods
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
    return JSON.parse(this._body);
  }

  async text() {
    return this._body;
  }
}

describe('POST /quotes', () => {
  it('creates a quote and returns totals', async () => {
    const req = new MockNextRequest('http://localhost/api/quotes', {
      method: 'POST',
      headers: { 
        'Content-Type': 'application/json',
        'User-Agent': 'jest-test-runner' 
      },
      body: JSON.stringify({
        customerName: 'John Doe',
        customerEmail: 'john@example.com',
        customerPhone: '123456789',
        customerAddress: '123 Test St',
        projectTitle: 'Test Project',
        projectDescription: 'Test description',
        items: [
          { description: 'Labour', quantity: 2, unitPrice: 50, total: 100 },
          { description: 'Materials', quantity: 1, unitPrice: 20, total: 20 }
        ],
        laborHours: 0,
        laborRate: 0,
        materialsCost: 0,
        vatRate: 0,
        validityDays: 30,
        notes: 'Test notes',
        termsConditions: 'Standard terms'
      })
    }) as any;
    const res = await quotesPOST(req);
    expect(res.status).toBe(201);
    const data = await res.json();
    expect(data).toHaveProperty('id');
    expect(data.subtotal).toBe(120);
    expect(data.total).toBe(120);
    expect(data.status).toBe('draft');
  });
});
