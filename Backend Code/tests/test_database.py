"""
Test database functionality
"""
import pytest
from fastapi.testclient import TestClient
from sqlalchemy.orm import Session
from datetime import datetime, timedelta, timezone
from tests.conftest import client, test_token, auth_headers, test_db
from app.database import (
    User,
    TraderProfile,
    Job,
    Quote,
    Review,
    Subscription,
    DatabaseService,
    generate_id
)

def test_user_creation(test_db: Session):
    """Test user creation and retrieval"""
    db = DatabaseService()
    db.db = test_db
    
    # Create user
    user = db.create_user(
        email="test@example.com",
        password="SecurePass123!",
        full_name="Test User",
        role="trader"
    )
    
    assert user.id is not None
    assert user.email == "test@example.com"
    assert user.full_name == "Test User"
    assert user.role == "trader"
    assert user.is_active is True
    assert user.is_verified is False
    
    # Retrieve user
    found_user = db.get_user_by_email("test@example.com")
    assert found_user is not None
    assert found_user.id == user.id
    
    found_user = db.get_user_by_id(user.id)
    assert found_user is not None
    assert found_user.email == "test@example.com"

def test_trader_profile(test_db: Session):
    """Test trader profile creation and retrieval"""
    db = DatabaseService()
    db.db = test_db
    
    # Create user first
    user = db.create_user(
        email="trader@example.com",
        password="SecurePass123!",
        full_name="Test Trader",
        role="trader"
    )
    
    # Create trader profile
    profile = db.create_trader_profile(
        user_id=user.id,
        business_name="Test Plumbing Ltd",
        trades=["plumbing", "heating"],
        service_areas=["M1", "M2", "M3"]
    )
    
    assert profile.id is not None
    assert profile.user_id == user.id
    assert profile.business_name == "Test Plumbing Ltd"
    assert "plumbing" in profile.trades
    assert "M1" in profile.service_areas
    
    # Retrieve profile
    found_profile = db.get_trader_profile(profile.id)
    assert found_profile is not None
    assert found_profile.business_name == "Test Plumbing Ltd"

def test_job_creation(test_db: Session):
    """Test job creation and retrieval"""
    db = DatabaseService()
    db.db = test_db
    
    # Create customer
    customer = db.create_user(
        email="customer@example.com",
        password="SecurePass123!",
        full_name="Test Customer",
        role="customer"
    )
    
    # Create job
    job = db.create_job(
        customer_id=customer.id,
        title="Fix Leaking Tap",
        description="Kitchen tap is leaking and needs repair",
        trade_category="plumbing",
        address="123 Test St",
        postcode="M1 1AB",
        budget_min=50,
        budget_max=100
    )
    
    assert job.id is not None
    assert job.customer_id == customer.id
    assert job.title == "Fix Leaking Tap"
    assert job.trade_category == "plumbing"
    assert job.status == "open"
    
    # Test job retrieval for trader
    trader = db.create_user(
        email="trader@example.com",
        password="SecurePass123!",
        full_name="Test Trader",
        role="trader"
    )
    
    trader_profile = db.create_trader_profile(
        user_id=trader.id,
        business_name="Test Plumbing",
        trades=["plumbing"],
        service_areas=["M1"]
    )
    
    jobs = db.get_jobs_for_trader(trader_profile.id)
    assert len(jobs) > 0
    assert any(j.id == job.id for j in jobs)

def test_quote_lifecycle(test_db: Session):
    """Test quote creation and status updates"""
    # Create test data
    db = DatabaseService()
    db.db = test_db
    
    customer = db.create_user(
        email="customer@example.com",
        password="SecurePass123!",
        full_name="Test Customer",
        role="customer"
    )
    
    trader = db.create_user(
        email="trader@example.com",
        password="SecurePass123!",
        full_name="Test Trader",
        role="trader"
    )
    
    trader_profile = db.create_trader_profile(
        user_id=trader.id,
        business_name="Test Plumbing",
        trades=["plumbing"],
        service_areas=["M1"]
    )
    
    job = db.create_job(
        customer_id=customer.id,
        title="Fix Leaking Tap",
        description="Kitchen tap is leaking and needs repair",
        trade_category="plumbing",
        address="123 Test St",
        postcode="M1 1AB"
    )
    
    # Create quote
    quote = Quote(
        id=generate_id(),
        job_id=job.id,
        trader_id=trader_profile.id,
        items=[{"description": "Labor", "quantity": 1, "unit_price": 50}],
        labor_hours=2,
        labor_rate=50,
        materials_cost=20,
        total_amount=120,
        valid_until=datetime.now(timezone.utc) + timedelta(days=30)
    )
    
    test_db.add(quote)
    test_db.commit()
    
    assert quote.id is not None
    assert quote.status == "draft"
    
    # Update quote status
    quote.status = "sent"
    quote.sent_at = datetime.now(timezone.utc)
    test_db.commit()
    
    # Reload quote
    test_db.refresh(quote)
    assert quote.status == "sent"
    assert quote.sent_at is not None

def test_review_system(test_db: Session):
    """Test review creation and trader rating updates"""
    db = DatabaseService()
    db.db = test_db
    
    # Create test data
    customer = db.create_user(
        email="customer@example.com",
        password="SecurePass123!",
        full_name="Test Customer",
        role="customer"
    )
    
    trader = db.create_user(
        email="trader@example.com",
        password="SecurePass123!",
        full_name="Test Trader",
        role="trader"
    )
    
    trader_profile = db.create_trader_profile(
        user_id=trader.id,
        business_name="Test Plumbing",
        trades=["plumbing"],
        service_areas=["M1"]
    )
    
    job = db.create_job(
        customer_id=customer.id,
        title="Fix Leaking Tap",
        description="Kitchen tap is leaking and needs repair",
        trade_category="plumbing",
        address="123 Test St",
        postcode="M1 1AB"
    )
    
    # Create review
    review = Review(
        id=generate_id(),
        job_id=job.id,
        reviewer_id=customer.id,
        trader_id=trader_profile.id,
        rating=5,
        title="Great service",
        comment="Very professional and punctual",
        is_verified=True,
        created_at=datetime.now(timezone.utc)
    )
    
    test_db.add(review)
    test_db.commit()
    
    assert review.id is not None
    assert review.rating == 5
    
    # Check trader rating update
    test_db.refresh(trader_profile)
    assert trader_profile.avg_rating == 5.0
    assert trader_profile.total_reviews == 1
    
    # Add another review
    review2 = Review(
        id=generate_id(),
        job_id=job.id,
        reviewer_id=customer.id,
        trader_id=trader_profile.id,
        rating=4,
        title="Good work",
        comment="Satisfied with the service",
        is_verified=True,
                created_at=datetime.now(timezone.utc)
    )
    
    test_db.add(review2)
    test_db.commit()
    test_db.refresh(trader_profile)
    
    assert trader_profile.avg_rating == 4.5
    assert trader_profile.total_reviews == 2

def test_subscription_management(test_db: Session):
    """Test subscription creation and management"""
    db = DatabaseService()
    db.db = test_db
    
    # Create trader
    trader = db.create_user(
        email="trader@example.com",
        password="SecurePass123!",
        full_name="Test Trader",
        role="trader"
    )
    
    trader_profile = db.create_trader_profile(
        user_id=trader.id,
        business_name="Test Plumbing",
        trades=["plumbing"],
        service_areas=["M1"]
    )
    
    # Create subscription
    subscription = Subscription(
        id=generate_id(),
        trader_id=trader_profile.id,
        stripe_customer_id="cus_test",
        stripe_subscription_id="sub_test",
        tier="professional",
        status="active",
        current_period_start=datetime.now(timezone.utc),
        current_period_end=datetime.now(timezone.utc) + timedelta(days=30),
        leads_limit=100
    )
    
    test_db.add(subscription)
    test_db.commit()
    
    assert subscription.id is not None
    assert subscription.status == "active"
    assert subscription.tier == "professional"
    
    # Test subscription update
    subscription.leads_this_month += 1
    test_db.commit()
    test_db.refresh(subscription)
    
    assert subscription.leads_this_month == 1
    
    # Test subscription cancellation
    subscription.status = "cancelled"
    subscription.cancel_at_period_end = True
    test_db.commit()
    test_db.refresh(subscription)
    
    assert subscription.status == "cancelled"
    assert subscription.cancel_at_period_end is True