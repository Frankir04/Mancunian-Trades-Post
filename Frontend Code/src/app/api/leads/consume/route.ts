import { NextResponse } from 'next/server';
import { z } from 'zod';
import { consumeLead } from '../../../../lib/subscriptions';

const ConsumeSchema = z.object({ traderId: z.string() });

export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  const parsed = ConsumeSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: 'Invalid request' }, { status: 400 });

  const { traderId } = parsed.data;
  const res = consumeLead(traderId);
  if (!res.allowed) {
    return NextResponse.json({ allowed: false, used: res.used, limit: res.limit }, { status: 429 });
  }
  return NextResponse.json({ allowed: true, used: res.used, limit: res.limit }, { status: 200 });
}
