import { NextResponse } from 'next/server';
import { setSubscription, getCurrentSubscription } from '../../../../lib/subscriptions';

// Stripe webhook events handler
export async function POST(req: Request) {
  try {
    const body = await req.text();
    const signature = req.headers.get('stripe-signature');
    
    // In production, verify webhook signature with Stripe
    // const event = stripe.webhooks.constructEvent(body, signature, process.env.STRIPE_WEBHOOK_SECRET);
    
    // For demo, parse the mock event
    const event = JSON.parse(body);
    
    console.log(`Processing Stripe webhook: ${event.type}`);
    
    switch (event.type) {
      case 'payment_intent.succeeded':
        await handlePaymentSuccess(event.data.object);
        break;
        
      case 'payment_intent.payment_failed':
        await handlePaymentFailure(event.data.object);
        break;
        
      case 'invoice.payment_succeeded':
        await handleSubscriptionRenewal(event.data.object);
        break;
        
      case 'invoice.payment_failed':
        await handleSubscriptionPaymentFailed(event.data.object);
        break;
        
      case 'customer.subscription.deleted':
        await handleSubscriptionCancellation(event.data.object);
        break;
        
      case 'customer.subscription.updated':
        await handleSubscriptionUpdate(event.data.object);
        break;
        
      default:
        console.log(`Unhandled event type: ${event.type}`);
    }
    
    return NextResponse.json({ received: true, processed: event.type }, { status: 200 });
    
  } catch (error) {
    console.error('Webhook processing error:', error);
    return NextResponse.json({ 
      error: 'Webhook processing failed',
      message: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 400 });
  }
}

async function handlePaymentSuccess(paymentIntent: any) {
  const { customer, metadata } = paymentIntent;
  
  if (metadata?.traderId && metadata?.plan) {
    // Activate subscription
    const subscription = {
      traderId: metadata.traderId,
      plan: metadata.plan as 'Starter' | 'Pro' | 'Elite',
      tier: metadata.plan as 'Starter' | 'Pro' | 'Elite',
      status: 'Active' as const,
      cycle: metadata.cycle || 'monthly',
      renewAt: new Date(Date.now() + (metadata.cycle === 'annual' ? 365 : 30) * 24 * 60 * 60 * 1000).toISOString(),
      leadAllowanceMonthly: metadata.plan === 'Elite' ? 9999 : (metadata.plan === 'Pro' ? 50 : 5),
      createdAt: new Date().toISOString(),
      stripeCustomerId: customer,
      stripeSubscriptionId: paymentIntent.id
    };
    
    setSubscription(subscription);
    
    // In production: send welcome email, activate features, etc.
    console.log(`Subscription activated for trader ${metadata.traderId} - ${metadata.plan} plan`);
  }
}

async function handlePaymentFailure(paymentIntent: any) {
  const { customer, metadata } = paymentIntent;
  
  if (metadata?.traderId) {
    const currentSub = await getCurrentSubscription(metadata.traderId);
    if (currentSub) {
      setSubscription({
        ...currentSub,
        status: 'PastDue'
      });
    }
    
    // In production: send payment failure notification
    console.log(`Payment failed for trader ${metadata.traderId}`);
  }
}

async function handleSubscriptionRenewal(invoice: any) {
  const { customer, subscription, metadata } = invoice;
  
  if (metadata?.traderId) {
    const currentSub = await getCurrentSubscription(metadata.traderId);
    if (currentSub) {
      setSubscription({
        ...currentSub,
        status: 'Active',
        renewAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString()
      });
    }
    
    console.log(`Subscription renewed for trader ${metadata.traderId}`);
  }
}

async function handleSubscriptionPaymentFailed(invoice: any) {
  const { customer, metadata } = invoice;
  
  if (metadata?.traderId) {
    const currentSub = await getCurrentSubscription(metadata.traderId);
    if (currentSub) {
      setSubscription({
        ...currentSub,
        status: 'PastDue'
      });
    }
    
    console.log(`Subscription payment failed for trader ${metadata.traderId}`);
  }
}

async function handleSubscriptionCancellation(subscription: any) {
  const { customer, metadata } = subscription;
  
  if (metadata?.traderId) {
    const currentSub = await getCurrentSubscription(metadata.traderId);
    if (currentSub) {
      setSubscription({
        ...currentSub,
        status: 'Canceled'
      });
    }
    
    console.log(`Subscription canceled for trader ${metadata.traderId}`);
  }
}

async function handleSubscriptionUpdate(subscription: any) {
  const { customer, metadata, items } = subscription;
  
  if (metadata?.traderId) {
    // Handle plan changes, billing cycle updates, etc.
    console.log(`Subscription updated for trader ${metadata.traderId}`);
  }
}
