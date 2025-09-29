/// <reference types="jest" />
import { describe, it, expect } from '@jest/globals';
import { GET as profileGET } from '../../src/app/api/profiles/[traderId]/route';

describe('GET /profiles/{traderId}', () => {
  it('returns public trader profile', async () => {
    const res: any = await profileGET(new Request('http://localhost/api/profiles/x'), { params: { traderId: 'tr_123' } });
    expect(res.status).toBe(200);
    const data = await res.json();
    expect(data).toHaveProperty('id', 'tr_123');
    expect(data).toHaveProperty('trades');
    expect(Array.isArray(data.trades)).toBe(true);
    expect(data).toHaveProperty('verificationStatus');
    expect(data).toHaveProperty('avgRating');
    expect(data).toHaveProperty('reviewCount');
  });
});
