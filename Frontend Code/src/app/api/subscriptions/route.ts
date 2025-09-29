import { NextResponse } from 'next/server';
import { z } from 'zod';
import { capabilitiesFor, setSubscription } from '../../../lib/subscriptions';

// Enhanced subscription schema with payment validation
const SubscriptionUpsert = z.object({ 
  traderId: z.string().min(1, 'Trader ID is required'),
  plan: z.enum(['Starter', 'Pro', 'Elite']), 
  status: z.enum(['Active', 'PastDue', 'Canceled', 'Trialing']), 
  renewAt: z.string().optional(),
  billingDetails: z.object({
    email: z.string().email('Valid email required'),
    fullName: z.string().min(1, 'Full name required'),
    company: z.string().optional(),
    address: z.string().min(1, 'Address required'),
    city: z.string().min(1, 'City required'),
    postcode: z.string().min(1, 'Postcode required'),
    country: z.string().default('United Kingdom'),
    vatNumber: z.string().optional()
  }).optional(),
  cycle: z.enum(['monthly', 'annual']).default('monthly'),
  paymentMethodId: z.string().optional()
});

export async function POST(req: Request) {
  try {
    const body = await req.json().catch(() => null);
    const parsed = SubscriptionUpsert.safeParse(body);
    
    if (!parsed.success) {
      const formatted = parsed.error.flatten();
      return NextResponse.json({ 
        error: 'Invalid subscription data',
        details: formatted.fieldErrors,
        formErrors: formatted.formErrors
      }, { status: 400 });
    }

    const { traderId, plan, status, renewAt, billingDetails, cycle } = parsed.data;
    
    // Get capabilities for the selected plan
    const caps = capabilitiesFor(plan);
    const leadAllowanceMonthly = caps.unlimitedLeads ? 9999 : caps.maxLeadsPerMonth;
    
    // Calculate pricing based on plan and cycle
    const planPricing = {
      'Starter': { monthly: 0, annual: 0 },
      'Pro': { monthly: 39, annual: 390 },
      'Elite': { monthly: 99, annual: 990 }
    };
    
    const amount = planPricing[plan][cycle];
    
    // Create subscription record
    const subscriptionId = `sub_${Date.now().toString(36)}${Math.random().toString(36).substr(2, 5)}`.toUpperCase();
    const subscription = {
      id: subscriptionId,
      traderId,
      plan,
      tier: plan,
      status,
      cycle,
      amount,
      renewAt: renewAt || new Date(Date.now() + (cycle === 'annual' ? 365 : 30) * 24 * 60 * 60 * 1000).toISOString(),
      leadAllowanceMonthly,
      createdAt: new Date().toISOString(),
      billingDetails
    };
    
    // Set subscription in system
    setSubscription(subscription);
    
    // Return success response with subscription details and capabilities
    return NextResponse.json({ 
      ok: true,
      subscription: {
        ...subscription,
        capabilities: caps
      },
      message: `Successfully subscribed to ${plan} plan`,
      nextSteps: [
        'Complete your trader profile',
        'Verify your business credentials', 
        'Start receiving job leads'
      ]
    }, { status: 200 });

  } catch (error) {
    console.error('Subscription creation error:', error);
    return NextResponse.json({ 
      error: 'Internal server error',
      message: 'Failed to create subscription. Please try again.'
    }, { status: 500 });
  }
}
