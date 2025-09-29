"""
Subscription model for premium memberships
"""
from sqlalchemy import Column, String, Float, Boolean, DateTime, ForeignKey, JSON, Enum as SQLEnum
from sqlalchemy.sql import func
from sqlalchemy.orm import relationship
import enum
from ..database import Base

class SubscriptionType(str, enum.Enum):
    FREE = "free"  # Basic account
    PRO = "pro"  # Pro trader features
    PREMIUM = "premium"  # Full premium features

class SubscriptionStatus(str, enum.Enum):
    ACTIVE = "active"
    CANCELLED = "cancelled"
    PAST_DUE = "past_due"
    UNPAID = "unpaid"
    TRIALING = "trialing"

class Subscription(Base):
    __tablename__ = "subscriptions"
    
    id = Column(String, primary_key=True, index=True)
    user_id = Column(String, ForeignKey("users.id"), nullable=False)
    
    # Subscription Details
    type = Column(SQLEnum(SubscriptionType), nullable=False, default=SubscriptionType.FREE)
    status = Column(SQLEnum(SubscriptionStatus), nullable=False, default=SubscriptionStatus.ACTIVE)
    
    # Billing
    stripe_subscription_id = Column(String, nullable=True)
    stripe_customer_id = Column(String, nullable=True)
    price_id = Column(String, nullable=True)
    amount = Column(Float, nullable=True)
    currency = Column(String, default="GBP")
    billing_interval = Column(String, nullable=True)  # monthly/yearly
    
    # Features & Limits
    features = Column(JSON, nullable=True)  # Array of enabled features
    quote_limit = Column(Float, nullable=True)
    job_limit = Column(Float, nullable=True)
    api_rate_limit = Column(Float, nullable=True)
    
    # Dates
    trial_end = Column(DateTime, nullable=True)
    current_period_start = Column(DateTime, nullable=True)
    current_period_end = Column(DateTime, nullable=True)
    cancelled_at = Column(DateTime, nullable=True)
    
    created_at = Column(DateTime, default=func.now())
    updated_at = Column(DateTime, default=func.now(), onupdate=func.now())