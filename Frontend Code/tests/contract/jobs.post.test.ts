/// <reference types="jest" />
import { describe, it, expect, jest } from '@jest/globals';

jest.mock('../../src/lib/jobs-repo', () => ({
  jobsRepo: {
    create: jest.fn(async (input: any) => ({ id: 'job_mock', status: 'Open', createdAt: '2025-01-01T00:00:00Z', ...input }))
  }
}));

// eslint-disable-next-line @typescript-eslint/no-var-requires
const { POST: jobsPOST } = require('../../src/app/api/jobs/route');

describe('POST /jobs', () => {
  it('creates a job and returns 201 with job payload', async () => {
    const req = new Request('http://localhost/api/jobs', {
      method: 'POST',
      body: JSON.stringify({
        trade: 'plumbing',
        description: 'Fix leaking tap in kitchen',
        address: '10 Downing St, London',
        budget: { min: 50, max: 150 },
        urgency: 'Medium'
      }),
      headers: { 'Content-Type': 'application/json' }
    } as any);
    const res: any = await jobsPOST(req);
    expect(res.status).toBe(201);
    const data = await res.json();
    expect(data).toMatchObject({ id: 'job_mock', status: 'Open', trade: 'plumbing' });
  });

  it('validates bad payloads', async () => {
    const req = new Request('http://localhost/api/jobs', { method: 'POST', body: '{}' } as any);
    const res: any = await jobsPOST(req);
    expect(res.status).toBe(400);
    const data = await res.json();
    expect(data).toHaveProperty('error');
  });
});
