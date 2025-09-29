import { NextResponse } from 'next/server';
import { getCapabilitiesForTrader } from '../../../../lib/subscriptions';

export async function GET(_: Request, { params }: { params: { traderId: string } }) {
  const { traderId } = params;
  const caps = getCapabilitiesForTrader(traderId);
  return NextResponse.json(caps, { status: 200 });
}
