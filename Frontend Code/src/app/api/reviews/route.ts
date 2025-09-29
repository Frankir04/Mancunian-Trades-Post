import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';

const ReviewCreate = z.object({ 
  jobId: z.string(), 
  reviewerId: z.string(), 
  rating: z.number().int().min(1).max(5), 
  comment: z.string().optional(), 
  media: z.array(z.string().url()).optional() 
});

// Get reviews - for now returns empty array since we don't have real reviews yet
export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const limit = parseInt(searchParams.get('limit') || '10');
    const offset = parseInt(searchParams.get('offset') || '0');
    
    // For now, return empty array since we don't have real reviews yet
    // This will be populated when users start leaving real reviews through the platform
    return NextResponse.json({
      reviews: [],
      total: 0,
      hasMore: false
    });
  } catch (error) {
    console.error('Error fetching reviews:', error);
    return NextResponse.json(
      { error: 'Failed to fetch reviews' },
      { status: 500 }
    );
  }
}

export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  const parsed = ReviewCreate.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: 'Invalid review' }, { status: 400 });
  const id = Math.random().toString(36).slice(2);
  return NextResponse.json({ id, verified: true, createdAt: new Date().toISOString(), ...parsed.data }, { status: 201 });
}
