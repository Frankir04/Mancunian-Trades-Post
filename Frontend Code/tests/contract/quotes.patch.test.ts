/// <reference types="jest" />
import { describe, it, expect } from '@jest/globals';
import { PATCH as quotePATCH } from '../../src/app/api/quotes/[quoteId]/route';

describe('PATCH /quotes/{quoteId}', () => {
  it('updates quote status and returns updated quote', async () => {
    const req = new Request('http://localhost/api/quotes/q_1', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: 'Accepted' })
    } as any);
    const res: any = await quotePATCH(req, { params: { quoteId: 'q_1' } });
    expect(res.status).toBe(200);
    const data = await res.json();
    expect(data).toHaveProperty('id', 'q_1');
    expect(data).toHaveProperty('status', 'Accepted');
  });
});
