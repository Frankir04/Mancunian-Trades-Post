import { describe, expect, it, beforeEach } from '@jest/globals';
import { cookies } from 'next/headers';
import { createSession, readSession, clearSession } from '../../src/lib/auth';

import { resetCookieStore, cookieMocks } from '../mocks/next-headers';

describe('Auth Flow', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    resetCookieStore(); // Clear cookie store before each test
  });

  it('should create and read sessions', async () => {
    // Mock cookie for readSession
    const session = { role: 'homeowner', userId: 'test-user', name: 'Test User' };

    // Create session
    const created = createSession('homeowner', 'test-user', 'Test User');
    expect(created).toEqual(session);

    // Mock the get method to return our test cookie
    cookieMocks.get.mockReturnValue({ value: JSON.stringify(session) });    // Verify cookie was set with correct data (order doesn't matter)
    expect(cookieMocks.set).toHaveBeenCalledWith('mp_session', expect.stringContaining('homeowner'), expect.any(Object));
    expect(cookieMocks.set).toHaveBeenCalledWith('mp_session', expect.stringContaining('test-user'), expect.any(Object));
    expect(cookieMocks.set).toHaveBeenCalledWith('mp_session', expect.stringContaining('Test User'), expect.any(Object));

    // Read session
    const read = readSession();
    expect(read).toEqual(session);

    // Clear session
    clearSession();
    expect(cookieMocks.delete).toHaveBeenCalledWith('mp_session');
  });

  it('should handle invalid sessions', () => {
    // Mock invalid cookie
    cookieMocks.get.mockReturnValue({ value: 'invalid-json' });

    // Should return null for invalid session
    const session = readSession();
    expect(session).toBeNull();
  });
});