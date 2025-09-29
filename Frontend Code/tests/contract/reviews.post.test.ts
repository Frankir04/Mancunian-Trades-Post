/// <reference types="jest" />
import { describe, it, expect } from '@jest/globals';
import { POST as reviewsPOST } from '../../src/app/api/reviews/route';

describe('POST /reviews', () => {
  it('creates a verified review', async () => {
    const req = new Request('http://localhost/api/reviews', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ jobId: 'job_1', reviewerId: 'user_1', rating: 5 })
    } as any);
    const res: any = await reviewsPOST(req);
    expect(res.status).toBe(201);
    const data = await res.json();
    expect(data).toHaveProperty('id');
    expect(data.verified).toBe(true);
  });
});
