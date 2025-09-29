"""
Database models and connection setup using SQLAlchemy
"""
import os
from sqlalchemy import create_engine, Column, Integer, String, Float, Boolean, DateTime, Text, JSON, ForeignKey, event
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import sessionmaker, Session, relationship
from sqlalchemy.sql import func, select
from datetime import datetime
from typing import Optional, List, Dict, Any
import logging

logger = logging.getLogger(__name__)

# Import database configuration
from .config.database import get_engine, get_session_local, get_database_url

# Create engine and session
engine = get_engine()
SessionLocal = get_session_local()
Base = declarative_base()

# Database Models
class User(Base):
    __tablename__ = "users"
    
    id = Column(String, primary_key=True, index=True)
    email = Column(String, unique=True, index=True, nullable=False)
    password_hash = Column(String, nullable=False)  # Fixed column name
    full_name = Column(String, nullable=False)
    phone = Column(String, nullable=True)
    role = Column(String, nullable=False, default="trader")  # trader, customer, admin
    is_active = Column(Boolean, default=True)
    is_verified = Column(Boolean, default=False)
    created_at = Column(DateTime, default=func.now())
    updated_at = Column(DateTime, default=func.now(), onupdate=func.now())
    
    # Relationships
    trader_profile = relationship("TraderProfile", back_populates="user", uselist=False)
    jobs = relationship("Job", back_populates="customer")
    reviews_written = relationship("Review", back_populates="reviewer")

class TraderProfile(Base):
    __tablename__ = "trader_profiles"
    
    id = Column(String, primary_key=True, index=True)
    user_id = Column(String, ForeignKey("users.id"), unique=True, nullable=False)
    business_name = Column(String, nullable=False)
    description = Column(Text, nullable=True)
    trades = Column(JSON, nullable=False)  # List of trade specialities
    service_areas = Column(JSON, nullable=False)  # List of postcodes/areas
    coverage_radius_km = Column(Integer, default=20)
    hourly_rate = Column(Float, nullable=True)
    
    # Verification and ratings
    verification_status = Column(String, default="pending")  # pending, verified, rejected
    avg_rating = Column(Float, default=0.0)
    total_reviews = Column(Integer, default=0)
    total_jobs_completed = Column(Integer, default=0)
    
    # Subscription and activity
    subscription_tier = Column(String, default="free")  # free, starter, professional, premium
    is_active = Column(Boolean, default=True)
    last_active = Column(DateTime, default=func.now())
    
    # Profile media
    profile_photo_url = Column(String, nullable=True)
    portfolio_images = Column(JSON, nullable=True)  # List of image URLs
    
    created_at = Column(DateTime, default=func.now())
    updated_at = Column(DateTime, default=func.now(), onupdate=func.now())
    
    # Relationships
    user = relationship("User", back_populates="trader_profile")
    quotes = relationship("Quote", back_populates="trader")
    subscription = relationship("Subscription", back_populates="trader", uselist=False)

class Job(Base):
    __tablename__ = "jobs"
    
    id = Column(String, primary_key=True, index=True)
    customer_id = Column(String, ForeignKey("users.id"), nullable=False)
    
    title = Column(String, nullable=False)
    description = Column(Text, nullable=False)
    trade_category = Column(String, nullable=False)
    
    # Location
    address = Column(String, nullable=False)
    postcode = Column(String, nullable=False, index=True)
    latitude = Column(Float, nullable=True)
    longitude = Column(Float, nullable=True)
    
    # Budget and timeline
    budget_min = Column(Float, nullable=True)
    budget_max = Column(Float, nullable=True)
    urgency = Column(String, default="medium")  # low, medium, high, emergency
    preferred_start_date = Column(DateTime, nullable=True)
    
    # Status and workflow
    status = Column(String, default="open", index=True)  # open, assigned, in_progress, completed, cancelled
    photos = Column(JSON, nullable=True)  # List of photo URLs
    
    created_at = Column(DateTime, default=func.now())
    updated_at = Column(DateTime, default=func.now(), onupdate=func.now())
    
    # Relationships
    customer = relationship("User", back_populates="jobs")
    quotes = relationship("Quote", back_populates="job")
    reviews = relationship("Review", back_populates="job")

class Quote(Base):
    __tablename__ = "quotes"
    
    id = Column(String, primary_key=True, index=True)
    job_id = Column(String, ForeignKey("jobs.id"), nullable=False)
    trader_id = Column(String, ForeignKey("trader_profiles.id"), nullable=False)
    
    # Quote details
    items = Column(JSON, nullable=False)  # List of quote items
    labor_hours = Column(Float, default=0)
    labor_rate = Column(Float, default=0)
    materials_cost = Column(Float, default=0)
    total_amount = Column(Float, nullable=False)
    
    # Status and dates
    status = Column(String, default="draft")  # draft, sent, viewed, accepted, declined, expired
    valid_until = Column(DateTime, nullable=False)
    notes = Column(Text, nullable=True)
    
    sent_at = Column(DateTime, nullable=True)
    viewed_at = Column(DateTime, nullable=True)
    responded_at = Column(DateTime, nullable=True)
    
    created_at = Column(DateTime, default=func.now())
    updated_at = Column(DateTime, default=func.now(), onupdate=func.now())
    
    # Relationships
    job = relationship("Job", back_populates="quotes")
    trader = relationship("TraderProfile", back_populates="quotes")

class Review(Base):
    __tablename__ = "reviews"
    
    id = Column(String, primary_key=True, index=True)
    job_id = Column(String, ForeignKey("jobs.id"), nullable=False)
    reviewer_id = Column(String, ForeignKey("users.id"), nullable=False)
    trader_id = Column(String, ForeignKey("trader_profiles.id"), nullable=False)
    
    rating = Column(Integer, nullable=False)  # 1-5 stars
    title = Column(String, nullable=True)
    comment = Column(Text, nullable=True)
    photos = Column(JSON, nullable=True)  # List of photo URLs
    
    is_verified = Column(Boolean, default=False)
    is_public = Column(Boolean, default=True)
    
    created_at = Column(DateTime, default=func.now())
    
    # Relationships
    job = relationship("Job", back_populates="reviews")
    reviewer = relationship("User", back_populates="reviews_written")

class Subscription(Base):
    __tablename__ = "subscriptions"
    
    id = Column(String, primary_key=True, index=True)
    trader_id = Column(String, ForeignKey("trader_profiles.id"), unique=True, nullable=False)
    
    # Stripe details
    stripe_customer_id = Column(String, nullable=True)
    stripe_subscription_id = Column(String, nullable=True)
    
    # Subscription details
    tier = Column(String, nullable=False)  # starter, professional, premium
    status = Column(String, nullable=False)  # active, cancelled, expired, past_due
    
    # Billing
    current_period_start = Column(DateTime, nullable=False)
    current_period_end = Column(DateTime, nullable=False)
    cancel_at_period_end = Column(Boolean, default=False)
    
    # Usage tracking
    leads_this_month = Column(Integer, default=0)
    leads_limit = Column(Integer, nullable=True)
    
    created_at = Column(DateTime, default=func.now())
    updated_at = Column(DateTime, default=func.now(), onupdate=func.now())
    
    # Relationships
    trader = relationship("TraderProfile", back_populates="subscription")

# Event listeners for review system
@event.listens_for(Review, 'after_insert')
@event.listens_for(Review, 'after_update')
def update_trader_rating(mapper, connection, target):
    """Update trader's rating after a review is added or updated"""
    # Get average rating for trader's verified reviews
    stmt = select(func.avg(Review.rating)).where(
        Review.trader_id == target.trader_id,
        Review.is_verified == True
    )
    avg_rating = connection.scalar(stmt) or 0.0
    
    # Get total number of verified reviews
    stmt = select(func.count(Review.id)).where(
        Review.trader_id == target.trader_id,
        Review.is_verified == True
    )
    review_count = connection.scalar(stmt) or 0
    
    # Update trader profile
    stmt = TraderProfile.__table__.update().where(
        TraderProfile.id == target.trader_id
    ).values(
        avg_rating=avg_rating,
        total_reviews=review_count
    )
    connection.execute(stmt)

@event.listens_for(Review, 'after_delete')
def update_trader_rating_on_delete(mapper, connection, target):
    """Update trader's rating after a review is deleted"""
    # Same as update_trader_rating
    stmt = select(func.avg(Review.rating)).where(
        Review.trader_id == target.trader_id,
        Review.is_verified == True
    )
    avg_rating = connection.scalar(stmt) or 0.0
    
    stmt = select(func.count(Review.id)).where(
        Review.trader_id == target.trader_id,
        Review.is_verified == True
    )
    review_count = connection.scalar(stmt) or 0
    
    stmt = TraderProfile.__table__.update().where(
        TraderProfile.id == target.trader_id
    ).values(
        avg_rating=avg_rating,
        total_reviews=review_count
    )
    connection.execute(stmt)

# Database functions
def get_db() -> Session:
    """Get database session"""
    db = SessionLocal()
    try:
        return db
    finally:
        pass  # Don't close here, let the caller handle it

def create_tables():
    """Create all database tables"""
    try:
        Base.metadata.create_all(bind=engine)
        logger.info("Database tables created successfully")
    except Exception as e:
        logger.error(f"Error creating database tables: {e}")
        raise

# Utility functions
def generate_id() -> str:
    """Generate unique ID"""
    import uuid
    return str(uuid.uuid4())

# Database service functions
class DatabaseService:
    def __init__(self):
        self.db = SessionLocal()
    
    def __enter__(self):
        return self
    
    def __exit__(self, exc_type, exc_val, exc_tb):
        self.db.close()
    
    # User operations
    def create_user(self, email: str, password: str, full_name: str, role: str = "trader") -> User:
        """Create new user"""
        from .auth import password_manager

        user = User(
            id=generate_id(),
            email=email,
            password_hash=password_manager.hash_password(password),
            full_name=full_name,
            role=role
        )
        self.db.add(user)
        self.db.commit()
        self.db.refresh(user)
        return user
    
    def get_user_by_email(self, email: str) -> Optional[User]:
        """Get user by email"""
        return self.db.query(User).filter(User.email == email).first()
    
    def get_user_by_id(self, user_id: str) -> Optional[User]:
        """Get user by ID"""
        return self.db.query(User).filter(User.id == user_id).first()
    
    # Trader operations
    def create_trader_profile(self, user_id: str, business_name: str, trades: List[str], service_areas: List[str]) -> TraderProfile:
        """Create trader profile"""
        profile = TraderProfile(
            id=generate_id(),
            user_id=user_id,
            business_name=business_name,
            trades=trades,
            service_areas=service_areas
        )
        self.db.add(profile)
        self.db.commit()
        self.db.refresh(profile)
        return profile
    
    def get_trader_profile(self, trader_id: str) -> Optional[TraderProfile]:
        """Get trader profile by ID"""
        return self.db.query(TraderProfile).filter(TraderProfile.id == trader_id).first()
    
    # Job operations
    def create_job(self, customer_id: str, title: str, description: str, trade_category: str, 
                   address: str, postcode: str, budget_min: float = None, budget_max: float = None) -> Job:
        """Create new job posting"""
        job = Job(
            id=generate_id(),
            customer_id=customer_id,
            title=title,
            description=description,
            trade_category=trade_category,
            address=address,
            postcode=postcode,
            budget_min=budget_min,
            budget_max=budget_max
        )
        self.db.add(job)
        self.db.commit()
        self.db.refresh(job)
        return job
    
    def get_jobs_for_trader(self, trader_id: str, limit: int = 20) -> List[Job]:
        """Get available jobs for a trader based on their profile"""
        # This would implement AI matching logic
        # For now, return recent jobs in trader's service areas
        trader = self.get_trader_profile(trader_id)
        if not trader:
            return []
        
        return self.db.query(Job).filter(
            Job.status == "open",
            Job.trade_category.in_(trader.trades)
        ).order_by(Job.created_at.desc()).limit(limit).all()

# Only initialize database if we're not in test mode
if os.environ.get('TESTING') != 'yes':
    try:
        create_tables()
    except Exception as e:
        logger.error(f"Primary database init failed: {e}")
        # Attempt transparent fallback to local SQLite if not already using it
        primary_url = get_database_url()
        if not primary_url.startswith('sqlite'):
            try:
                logger.info("Falling back to local SQLite database due to primary DB failure")
                # Re-point environment variable to force sqlite usage for rest of process
                os.environ['DATABASE_URL'] = ''  # clear so get_database_url selects sqlite path
                fallback_engine = get_engine()
                engine = fallback_engine  # reassign module-level engine
                SessionLocal.configure(bind=fallback_engine)
                create_tables()
                logger.info("Fallback SQLite database initialized successfully")
            except Exception as inner:
                logger.critical(f"Fallback SQLite initialization also failed: {inner}")