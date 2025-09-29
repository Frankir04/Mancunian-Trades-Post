import { NextResponse } from 'next/server';
import { jobsRepo } from '../../../lib/jobs-repo';
import { JobCreateSchema } from '../../../lib/validation/job';

 

export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  const parsed = JobCreateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: 'Invalid job payload', issues: parsed.error.flatten() }, { status: 400 });
  }
  const created = await jobsRepo.create(parsed.data as any);
  return NextResponse.json(created, { status: 201 });
}
