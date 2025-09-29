import { NextResponse } from 'next/server';

export async function GET(_: Request, { params }: { params: { traderId: string } }) {
  const { traderId } = params;
  return NextResponse.json({ id: traderId, userId: `user_${traderId}`, trades: [], verificationStatus: 'Unverified', avgRating: 0, reviewCount: 0 }, { status: 200 });
}
