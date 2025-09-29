import { describe, expect, it } from '@jest/globals';
import { jobsRepo } from '../../src/lib/jobs-repo';

describe('Jobs Repository', () => {
  it('should use in-memory fallback in test environment', async () => {
    // Create a job
    const job = await jobsRepo.create({
      trade: 'plumbing',
      description: 'Test job',
      address: 'Test address'
    });

    expect(job.id).toBeTruthy();
    expect(job.status).toBe('Open');
    expect(job.trade).toBe('plumbing');

    // Get the job
    const retrieved = await jobsRepo.get(job.id);
    expect(retrieved).toBeDefined();
    expect(retrieved?.id).toBe(job.id);
    expect(retrieved?.trade).toBe('plumbing');
  });
});