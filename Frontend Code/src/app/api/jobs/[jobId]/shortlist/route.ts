import { NextResponse } from 'next/server';
import { jobsRepo } from '../../../../../lib/jobs-repo';
import { tradersRepo } from '../../../../../lib/traders-repo';
import { matchTraders } from '../../../../../lib/matching';

export async function GET(_: Request, { params }: { params: { jobId: string } }) {
  const { jobId } = params;
  const job = await jobsRepo.get(jobId);
  const traders = tradersRepo.list();
  const matches = matchTraders(job as any, traders as any);

  return NextResponse.json({ jobId, matches }, { status: 200 });
}
