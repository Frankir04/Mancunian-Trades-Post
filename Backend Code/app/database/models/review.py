"""
Review model for job reviews
"""
from sqlalchemy import Column, String, Float, DateTime, ForeignKey, JSON, Text
from sqlalchemy.sql import func
from sqlalchemy.orm import relationship
from ..database import Base

class Review(Base):
    __tablename__ = "reviews"
    
    id = Column(String, primary_key=True, index=True)
    job_id = Column(String, ForeignKey("jobs.id"), nullable=False)
    reviewer_id = Column(String, ForeignKey("users.id"), nullable=False)
    trader_id = Column(String, ForeignKey("trader_profiles.id"), nullable=False)
    
    # Review Content
    rating = Column(Float, nullable=False)  # 1-5 stars
    comment = Column(Text, nullable=False)
    
    # Review Components
    quality_rating = Column(Float, nullable=True)  # 1-5
    timeliness_rating = Column(Float, nullable=True)  # 1-5
    communication_rating = Column(Float, nullable=True)  # 1-5
    value_rating = Column(Float, nullable=True)  # 1-5
    
    # Media
    photos = Column(JSON, nullable=True)  # Array of photo URLs
    
    # AI Analysis
    sentiment_score = Column(Float, nullable=True)
    key_positives = Column(JSON, nullable=True)  # Array of positive points
    key_negatives = Column(JSON, nullable=True)  # Array of negative points
    
    # Timestamps
    created_at = Column(DateTime, default=func.now())
    updated_at = Column(DateTime, default=func.now(), onupdate=func.now())
    
    # Relationships
    job = relationship("Job", back_populates="reviews")
    reviewer = relationship("User", back_populates="reviews_written")
    trader = relationship("TraderProfile", back_populates="reviews_received")