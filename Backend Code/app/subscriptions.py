from fastapi import APIRouter, HTTPException, Depends, BackgroundTasks
from pydantic import BaseModel, EmailStr, Field
from typing import List, Optional, Dict, Any
from datetime import datetime, timedelta
from enum import Enum
import stripe
import logging
from decimal import Decimal

# Configure Stripe with environment variables
import os
from dotenv import load_dotenv

load_dotenv()
stripe.api_key = os.getenv("STRIPE_SECRET_KEY", "sk_test_default")

router = APIRouter(prefix="/api/subscriptions", tags=["subscriptions"])
logger = logging.getLogger(__name__)

# Pydantic Models
class SubscriptionTier(str, Enum):
    STARTER = "starter"
    PROFESSIONAL = "professional" 
    PREMIUM = "premium"

class BillingCycle(str, Enum):
    MONTHLY = "monthly"
    YEARLY = "yearly"

class SubscriptionPlan(BaseModel):
    tier: SubscriptionTier
    billing_cycle: BillingCycle
    monthly_price: Decimal
    yearly_price: Decimal
    features: List[str]
    lead_limit: Optional[int] = None
    service_categories: int
    priority_placement: bool
    analytics_access: bool
    phone_support: bool

class CreateSubscriptionRequest(BaseModel):
    trader_id: str = Field(..., description="Unique trader identifier")
    tier: SubscriptionTier
    billing_cycle: BillingCycle
    email: EmailStr
    payment_method_id: str = Field(..., description="Stripe payment method ID")
    trial_days: Optional[int] = 7

class SubscriptionResponse(BaseModel):
    id: str
    trader_id: str
    tier: SubscriptionTier
    billing_cycle: BillingCycle
    status: str
    current_period_start: datetime
    current_period_end: datetime
    trial_end: Optional[datetime] = None
    cancel_at_period_end: bool
    monthly_leads_used: int
    monthly_leads_limit: Optional[int]
    features: List[str]

class UsageMetrics(BaseModel):
    leads_received: int
    leads_responded: int
    jobs_completed: int
    revenue_generated: Decimal
    customer_rating: float
    response_time_avg: int  # minutes

# Subscription Plan Configuration
SUBSCRIPTION_PLANS = {
    SubscriptionTier.STARTER: SubscriptionPlan(
        tier=SubscriptionTier.STARTER,
        billing_cycle=BillingCycle.MONTHLY,  # Default
        monthly_price=Decimal("29.00"),
        yearly_price=Decimal("290.00"),
        features=[
            "Professional trader profile with photo gallery",
            "Up to 10 verified leads per month", 
            "24-hour lead response guarantee",
            "Basic job management dashboard",
            "Customer review management system",
            "Mobile app access (iOS & Android)",
            "Email support (48-hour response)",
            "Insurance verification badge",
            "Basic project photo uploads (up to 20)",
            "Customer communication portal",
            "Standard listing in search results",
            "Weekly performance reports"
        ],
        lead_limit=10,
        service_categories=3,
        priority_placement=False,
        analytics_access=False,
        phone_support=False
    ),
    SubscriptionTier.PROFESSIONAL: SubscriptionPlan(
        tier=SubscriptionTier.PROFESSIONAL,
        billing_cycle=BillingCycle.MONTHLY,
        monthly_price=Decimal("79.00"),
        yearly_price=Decimal("790.00"),
        features=[
            "Priority placement in all search results",
            "Up to 50 verified leads per month",
            "Instant lead notifications (SMS + Email + Push)",
            "AI-powered job matching & recommendations",
            "Advanced analytics & market insights",
            "Professional quote builder with templates",
            "Multi-service category access (up to 8)",
            "Enhanced insurance verification with badges",
            "Video consultation booking system",
            "Phone support during business hours",
            "Marketing toolkit & social media assets",
            "Competitor analysis reports",
            "Customer relationship management (CRM)",
            "Unlimited project photo uploads",
            "Before/after showcase galleries",
            "Customer feedback automation",
            "Lead scoring and quality metrics",
            "Integration with accounting software"
        ],
        lead_limit=50,
        service_categories=8,
        priority_placement=True,
        analytics_access=True,
        phone_support=True
    ),
    SubscriptionTier.PREMIUM: SubscriptionPlan(
        tier=SubscriptionTier.PREMIUM,
        billing_cycle=BillingCycle.MONTHLY,
        monthly_price=Decimal("149.00"),
        yearly_price=Decimal("1490.00"),
        features=[
            "Exclusive top placement & featured listings",
            "Unlimited verified leads",
            "Dedicated account manager",
            "Advanced AI business optimization",
            "Complete market domination tools",
            "White-glove customer onboarding",
            "All trade categories access",
            "Premium insurance partnerships with discounts",
            "Advanced video consultation suite",
            "24/7 priority phone & chat support",
            "Custom marketing campaigns",
            "Detailed ROI and profit analysis",
            "Team management & multi-user access",
            "API access for business integrations",
            "Custom branded customer portal",
            "Advanced scheduling & calendar sync",
            "Automatic invoice generation",
            "Equipment rental platform access",
            "Bulk material purchasing discounts",
            "Business coaching & growth consultation"
        ],
        lead_limit=None,  # Unlimited
        service_categories=999,  # All categories
        priority_placement=True,
        analytics_access=True,
        phone_support=True
    )
}

# Stripe Price IDs (create these in your Stripe dashboard)
STRIPE_PRICE_IDS = {
    (SubscriptionTier.STARTER, BillingCycle.MONTHLY): "price_starter_monthly",
    (SubscriptionTier.STARTER, BillingCycle.YEARLY): "price_starter_yearly",
    (SubscriptionTier.PROFESSIONAL, BillingCycle.MONTHLY): "price_professional_monthly",
    (SubscriptionTier.PROFESSIONAL, BillingCycle.YEARLY): "price_professional_yearly",
    (SubscriptionTier.PREMIUM, BillingCycle.MONTHLY): "price_premium_monthly",
    (SubscriptionTier.PREMIUM, BillingCycle.YEARLY): "price_premium_yearly",
}

@router.get("/plans", response_model=Dict[str, SubscriptionPlan])
async def get_subscription_plans():
    """Get all available subscription plans with pricing and features"""
    return {tier.value: plan for tier, plan in SUBSCRIPTION_PLANS.items()}

@router.post("/create", response_model=Dict[str, Any])
async def create_subscription(
    request: CreateSubscriptionRequest,
    background_tasks: BackgroundTasks
):
    """Create a new subscription for a trader"""
    try:
        # Get the subscription plan
        plan = SUBSCRIPTION_PLANS[request.tier]
        
        # Get Stripe price ID
        price_id = STRIPE_PRICE_IDS.get((request.tier, request.billing_cycle))
        if not price_id:
            raise HTTPException(status_code=400, detail="Invalid subscription configuration")

        # Create Stripe customer
        customer = stripe.Customer.create(
            email=request.email,
            metadata={
                "trader_id": request.trader_id,
                "tier": request.tier.value,
                "billing_cycle": request.billing_cycle.value
            }
        )

        # Attach payment method to customer
        stripe.PaymentMethod.attach(
            request.payment_method_id,
            customer=customer.id
        )

        # Set as default payment method
        stripe.Customer.modify(
            customer.id,
            invoice_settings={"default_payment_method": request.payment_method_id}
        )

        # Create subscription with trial period
        subscription_params = {
            "customer": customer.id,
            "items": [{"price": price_id}],
            "metadata": {
                "trader_id": request.trader_id,
                "tier": request.tier.value,
                "billing_cycle": request.billing_cycle.value
            },
            "payment_behavior": "default_incomplete",
            "expand": ["latest_invoice.payment_intent"]
        }

        if request.trial_days and request.trial_days > 0:
            subscription_params["trial_period_days"] = request.trial_days

        subscription = stripe.Subscription.create(**subscription_params)

        # Store subscription in database (implement your database logic here)
        subscription_data = {
            "id": subscription.id,
            "trader_id": request.trader_id,
            "stripe_customer_id": customer.id,
            "tier": request.tier.value,
            "billing_cycle": request.billing_cycle.value,
            "status": subscription.status,
            "current_period_start": datetime.fromtimestamp(subscription.current_period_start),
            "current_period_end": datetime.fromtimestamp(subscription.current_period_end),
            "trial_end": datetime.fromtimestamp(subscription.trial_end) if subscription.trial_end else None,
            "cancel_at_period_end": subscription.cancel_at_period_end,
            "created_at": datetime.utcnow()
        }

        # Add background task for welcome email and setup
        background_tasks.add_task(send_welcome_email, request.trader_id, request.tier)
        background_tasks.add_task(setup_trader_features, request.trader_id, request.tier)

        return {
            "subscription": subscription_data,
            "client_secret": subscription.latest_invoice.payment_intent.client_secret if subscription.latest_invoice else None,
            "status": subscription.status
        }

    except stripe.error.StripeError as e:
        logger.error(f"Stripe error creating subscription: {e}")
        raise HTTPException(status_code=400, detail=f"Payment processing error: {str(e)}")
    except Exception as e:
        logger.error(f"Error creating subscription: {e}")
        raise HTTPException(status_code=500, detail="Internal server error")

@router.get("/{trader_id}", response_model=SubscriptionResponse)
async def get_subscription(trader_id: str):
    """Get current subscription details for a trader"""
    try:
        # Retrieve subscription from database (implement your database logic)
        subscription_data = get_subscription_from_db(trader_id)
        
        if not subscription_data:
            raise HTTPException(status_code=404, detail="Subscription not found")

        # Get current plan features
        plan = SUBSCRIPTION_PLANS[SubscriptionTier(subscription_data["tier"])]
        
        return SubscriptionResponse(
            id=subscription_data["id"],
            trader_id=trader_id,
            tier=SubscriptionTier(subscription_data["tier"]),
            billing_cycle=BillingCycle(subscription_data["billing_cycle"]),
            status=subscription_data["status"],
            current_period_start=subscription_data["current_period_start"],
            current_period_end=subscription_data["current_period_end"],
            trial_end=subscription_data.get("trial_end"),
            cancel_at_period_end=subscription_data["cancel_at_period_end"],
            monthly_leads_used=subscription_data.get("monthly_leads_used", 0),
            monthly_leads_limit=plan.lead_limit,
            features=plan.features
        )

    except Exception as e:
        logger.error(f"Error retrieving subscription: {e}")
        raise HTTPException(status_code=500, detail="Internal server error")

@router.put("/{trader_id}/upgrade", response_model=Dict[str, Any])
async def upgrade_subscription(
    trader_id: str,
    new_tier: SubscriptionTier,
    billing_cycle: Optional[BillingCycle] = None
):
    """Upgrade or change a trader's subscription"""
    try:
        # Get current subscription
        current_sub = get_subscription_from_db(trader_id)
        if not current_sub:
            raise HTTPException(status_code=404, detail="Subscription not found")

        # Use current billing cycle if not specified
        if not billing_cycle:
            billing_cycle = BillingCycle(current_sub["billing_cycle"])

        # Get new price ID
        new_price_id = STRIPE_PRICE_IDS.get((new_tier, billing_cycle))
        if not new_price_id:
            raise HTTPException(status_code=400, detail="Invalid subscription configuration")

        # Update Stripe subscription
        subscription = stripe.Subscription.retrieve(current_sub["id"])
        updated_subscription = stripe.Subscription.modify(
            current_sub["id"],
            items=[{
                "id": subscription["items"]["data"][0]["id"],
                "price": new_price_id
            }],
            proration_behavior="create_prorations",
            metadata={
                "tier": new_tier.value,
                "billing_cycle": billing_cycle.value
            }
        )

        # Update database
        update_subscription_in_db(trader_id, {
            "tier": new_tier.value,
            "billing_cycle": billing_cycle.value,
            "updated_at": datetime.utcnow()
        })

        return {
            "message": "Subscription updated successfully",
            "new_tier": new_tier.value,
            "billing_cycle": billing_cycle.value,
            "effective_date": datetime.fromtimestamp(updated_subscription.current_period_end)
        }

    except stripe.error.StripeError as e:
        logger.error(f"Stripe error updating subscription: {e}")
        raise HTTPException(status_code=400, detail=f"Payment processing error: {str(e)}")
    except Exception as e:
        logger.error(f"Error updating subscription: {e}")
        raise HTTPException(status_code=500, detail="Internal server error")

@router.delete("/{trader_id}/cancel")
async def cancel_subscription(
    trader_id: str,
    immediate: bool = False
):
    """Cancel a trader's subscription"""
    try:
        # Get current subscription
        current_sub = get_subscription_from_db(trader_id)
        if not current_sub:
            raise HTTPException(status_code=404, detail="Subscription not found")

        if immediate:
            # Cancel immediately
            stripe.Subscription.delete(current_sub["id"])
            update_subscription_in_db(trader_id, {
                "status": "canceled",
                "canceled_at": datetime.utcnow()
            })
            message = "Subscription canceled immediately"
        else:
            # Cancel at period end
            stripe.Subscription.modify(
                current_sub["id"],
                cancel_at_period_end=True
            )
            update_subscription_in_db(trader_id, {
                "cancel_at_period_end": True
            })
            message = f"Subscription will cancel at period end: {current_sub['current_period_end']}"

        return {"message": message}

    except stripe.error.StripeError as e:
        logger.error(f"Stripe error canceling subscription: {e}")
        raise HTTPException(status_code=400, detail=f"Payment processing error: {str(e)}")
    except Exception as e:
        logger.error(f"Error canceling subscription: {e}")
        raise HTTPException(status_code=500, detail="Internal server error")

@router.get("/{trader_id}/usage", response_model=UsageMetrics)
async def get_usage_metrics(trader_id: str):
    """Get current month's usage metrics for a trader"""
    try:
        # Implement your database logic to get usage metrics
        metrics = get_trader_usage_metrics(trader_id)
        return UsageMetrics(**metrics)

    except Exception as e:
        logger.error(f"Error retrieving usage metrics: {e}")
        raise HTTPException(status_code=500, detail="Internal server error")

@router.post("/webhook")
async def stripe_webhook(request, background_tasks: BackgroundTasks):
    """Handle Stripe webhook events"""
    try:
        # Implement Stripe webhook signature verification
        event = request.json()
        
        # Handle different event types
        if event["type"] == "invoice.payment_succeeded":
            subscription_id = event["data"]["object"]["subscription"]
            # Update subscription status and send receipt
            background_tasks.add_task(handle_successful_payment, subscription_id)
            
        elif event["type"] == "invoice.payment_failed":
            subscription_id = event["data"]["object"]["subscription"]
            # Handle failed payment
            background_tasks.add_task(handle_failed_payment, subscription_id)
            
        elif event["type"] == "customer.subscription.deleted":
            subscription_id = event["data"]["object"]["id"]
            # Handle subscription cancellation
            background_tasks.add_task(handle_subscription_canceled, subscription_id)

        return {"status": "success"}

    except Exception as e:
        logger.error(f"Webhook error: {e}")
        raise HTTPException(status_code=400, detail="Webhook processing error")

# Mock database storage (replace with real database in production)
mock_subscriptions_db = {}

# Helper functions (implement based on your database)
def get_subscription_from_db(trader_id: str) -> Optional[Dict[str, Any]]:
    """Retrieve subscription from database"""
    return mock_subscriptions_db.get(trader_id)

def update_subscription_in_db(trader_id: str, data: Dict[str, Any]) -> None:
    """Update subscription in database"""
    if trader_id in mock_subscriptions_db:
        mock_subscriptions_db[trader_id].update(data)
    else:
        mock_subscriptions_db[trader_id] = data

def get_trader_usage_metrics(trader_id: str) -> Dict[str, Any]:
    """Get trader usage metrics from database"""
    # Mock data for demonstration - replace with real database queries
    import random
    return {
        "leads_received": random.randint(5, 25),
        "leads_responded": random.randint(3, 20), 
        "jobs_completed": random.randint(1, 15),
        "revenue_generated": Decimal(str(random.randint(500, 5000))),
        "customer_rating": round(random.uniform(4.0, 5.0), 1),
        "response_time_avg": random.randint(30, 240)
    }

async def send_welcome_email(trader_id: str, tier: SubscriptionTier):
    """Send welcome email with subscription details"""
    from .email_service import email_service
    # In production, get trader details from database
    trader_email = f"trader_{trader_id}@example.com"  # Replace with real lookup
    trader_name = f"Trader {trader_id}"  # Replace with real lookup
    await email_service.send_welcome_email(trader_email, trader_name, tier.value)

async def setup_trader_features(trader_id: str, tier: SubscriptionTier):
    """Set up trader account features based on subscription tier"""
    # Implement feature setup logic
    pass

async def handle_successful_payment(subscription_id: str):
    """Handle successful subscription payment"""
    # Implement payment success logic
    pass

async def handle_failed_payment(subscription_id: str):
    """Handle failed subscription payment"""
    # Implement payment failure logic
    pass

async def handle_subscription_canceled(subscription_id: str):
    """Handle subscription cancellation"""
    # Implement cancellation logic
    pass