import { NextResponse } from 'next/server';
import { z } from 'zod';

const QuoteUpdate = z.object({
  items: z.array(z.object({ description: z.string(), qty: z.number().nonnegative(), unitPrice: z.number().nonnegative() })).optional(),
  status: z.enum(['Draft', 'Sent', 'Accepted', 'Declined', 'Expired']).optional(),
  validityDate: z.string().optional(),
  notes: z.string().optional()
});

export async function PATCH(req: Request, { params }: { params: { quoteId: string } }) {
  const body = await req.json().catch(() => null);
  const parsed = QuoteUpdate.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: 'Invalid quote update' }, { status: 400 });
  return NextResponse.json({ id: params.quoteId, ...parsed.data }, { status: 200 });
}
