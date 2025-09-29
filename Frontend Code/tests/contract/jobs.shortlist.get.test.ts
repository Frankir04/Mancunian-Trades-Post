/// <reference types="jest" />
import { describe, it, expect, jest } from '@jest/globals';

// Mock the dependencies
jest.mock('../../src/lib/jobs-repo', () => ({
  jobsRepo: {
    create: jest.fn(async (input: any) => ({ id: 'job_mock', status: 'Open', createdAt: '2025-01-01T00:00:00Z', ...input })),
    get: jest.fn(async (id: string) => ({ id, trade: 'plumbing', description: 'Fix leaking pipe', address: '123 High Street' }))
  }
}));

jest.mock('../../src/lib/traders-repo', () => ({
  tradersRepo: {
    list: jest.fn(() => [
      { id: 'trader_1', trades: ['plumbing'], location: 'Manchester', rating: 4.5 },
      { id: 'trader_2', trades: ['plumbing', 'heating'], location: 'Manchester', rating: 4.2 }
    ])
  }
}));

jest.mock('../../src/lib/matching', () => ({
  matchTraders: jest.fn((job: any, traders: any) => [
    { traderId: 'trader_1', score: 8.5, reasons: ['Location match', 'Trade specialization'] },
    { traderId: 'trader_2', score: 7.8, reasons: ['Trade match', 'Good rating'] }
  ])
}));

import { GET as shortlistGET } from '../../src/app/api/jobs/[jobId]/shortlist/route';
import { POST as jobsPOST } from '../../src/app/api/jobs/route';

describe('GET /jobs/{jobId}/shortlist', () => {
  it('returns a shortlist with matches and reasons', async () => {
    const createReq = new Request('http://localhost/api/jobs', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        trade: 'plumbing',
        description: 'Fix leaking pipe in kitchen',
        address: '123 High Street, Manchester'
      })
    } as any);
    const created: any = await jobsPOST(createReq);
    const createdData = await created.json();
    const jobId = createdData.id;

    const res: any = await shortlistGET(new Request(`http://localhost/api/jobs/${jobId}/shortlist`), { params: { jobId } });
    expect(res.status).toBe(200);
    const data = await res.json();
    expect(data).toHaveProperty('jobId', jobId);
    expect(Array.isArray(data.matches)).toBe(true);
    expect(data.matches.length).toBeGreaterThan(0);
    const m = data.matches[0];
    expect(m).toHaveProperty('traderId');
    expect(typeof m.score).toBe('number');
    expect(Array.isArray(m.reasons)).toBe(true);
  });
});
