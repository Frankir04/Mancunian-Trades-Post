/// <reference types="jest" />
import { describe, it, expect } from '@jest/globals';
import { POST as subsPOST } from '../../src/app/api/subscriptions/route';

describe('POST /subscriptions', () => {
  it('upserts a subscription and returns allowance', async () => {
    const req = new Request('http://localhost/api/subscriptions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ traderId: 'tr_1', plan: 'Pro', status: 'Active' })
    } as any);
    const res: any = await subsPOST(req);
    expect(res.status).toBe(200);
    const data = await res.json();
    expect(data).toHaveProperty('subscription.leadAllowanceMonthly', 30);
    expect(data.subscription).toHaveProperty('plan', 'Pro');
    expect(data.subscription).toHaveProperty('status', 'Active');
  });
});
