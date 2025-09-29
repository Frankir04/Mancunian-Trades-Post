// Mock cookie store
let cookieStore: Map<string, string> = new Map();

// Mock cookie operations
const mockGet = jest.fn((key: string) => {
  const value = cookieStore.get(key);
  return value ? { value } : undefined;
});

const mockSet = jest.fn((key: string, value: string, _opts?: any) => {
  cookieStore.set(key, value);
});

const mockDelete = jest.fn((key: string) => {
  cookieStore.delete(key);
});

// Cookie API
export const cookies = jest.fn(() => ({
  get: mockGet,
  set: mockSet,
  delete: mockDelete
}));

// Headers API
export const headers = jest.fn(() => new Map());

// For test cleanup
export const resetCookieStore = () => {
  cookieStore.clear();
  mockGet.mockClear();
  mockSet.mockClear();
  mockDelete.mockClear();
  (cookies as jest.Mock).mockClear();
};

// For test assertions
export const cookieMocks = {
  get: mockGet,
  set: mockSet,
  delete: mockDelete
};