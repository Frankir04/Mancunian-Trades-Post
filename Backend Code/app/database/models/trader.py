"""
Trader profile model 
"""
from sqlalchemy import Column, String, Float, Boolean, DateTime, ForeignKey, JSON
from sqlalchemy.sql import func
from sqlalchemy.orm import relationship
from ..database import Base

class TraderProfile(Base):
    __tablename__ = "trader_profiles"
    
    id = Column(String, primary_key=True, index=True)
    user_id = Column(String, ForeignKey("users.id"), nullable=False)
    business_name = Column(String, nullable=False)
    
    # Contact & Business Details
    business_address = Column(String, nullable=False)
    postcode = Column(String, nullable=False)
    service_radius = Column(Float, nullable=False)  # Miles
    
    # Qualifications & Insurance
    trade_types = Column(JSON, nullable=False)  # Array of trade types
    qualifications = Column(JSON, nullable=True)  # Array of qualification details
    insurance_details = Column(JSON, nullable=True)  # Insurance policy details
    is_verified = Column(Boolean, default=False)
    
    # Ratings
    avg_rating = Column(Float, default=0.0)
    total_reviews = Column(Float, default=0)
    
    # Stripe Connect
    stripe_account_id = Column(String, nullable=True)
    is_stripe_enabled = Column(Boolean, default=False)
    
    created_at = Column(DateTime, default=func.now())
    updated_at = Column(DateTime, default=func.now(), onupdate=func.now())
    
    # Relationships
    user = relationship("User", back_populates="trader_profile")
    quotes = relationship("Quote", back_populates="trader")
    reviews_received = relationship("Review", back_populates="trader")