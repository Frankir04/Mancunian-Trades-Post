"""
Quote model for job quotes from traders
"""
from sqlalchemy import Column, String, Float, Boolean, DateTime, ForeignKey, JSON, Text, Enum as SQLEnum
from sqlalchemy.sql import func
from sqlalchemy.orm import relationship
import enum
from ..database import Base

class QuoteStatus(str, enum.Enum):
    DRAFT = "draft"  # Quote being prepared
    SUBMITTED = "submitted"  # Quote sent to customer
    ACCEPTED = "accepted"  # Customer accepted quote
    REJECTED = "rejected"  # Customer rejected quote
    EXPIRED = "expired"  # Quote past validity period
    WITHDRAWN = "withdrawn"  # Trader withdrew quote

class Quote(Base):
    __tablename__ = "quotes"
    
    id = Column(String, primary_key=True, index=True)
    job_id = Column(String, ForeignKey("jobs.id"), nullable=False)
    trader_id = Column(String, ForeignKey("trader_profiles.id"), nullable=False)
    
    # Quote Details
    amount = Column(Float, nullable=False)
    description = Column(Text, nullable=False)
    
    # Timing
    estimated_days = Column(Float, nullable=False)
    proposed_start_date = Column(DateTime, nullable=True)
    validity_period_days = Column(Float, default=30.0)
    
    # Components
    materials_cost = Column(Float, nullable=True)
    labor_cost = Column(Float, nullable=True)
    other_costs = Column(JSON, nullable=True)  # Array of {description: string, amount: float}
    
    # T&Cs
    payment_terms = Column(String, nullable=True)
    warranty_details = Column(String, nullable=True)
    
    # AI Analysis
    competitive_score = Column(Float, nullable=True)
    value_factors = Column(JSON, nullable=True)  # Array of positive value factors
    risk_factors = Column(JSON, nullable=True)  # Array of risk factors
    
    # Status
    status = Column(SQLEnum(QuoteStatus), nullable=False, default=QuoteStatus.DRAFT)
    is_active = Column(Boolean, default=True)
    
    # Timestamps
    created_at = Column(DateTime, default=func.now())
    updated_at = Column(DateTime, default=func.now(), onupdate=func.now())
    submitted_at = Column(DateTime, nullable=True)
    accepted_at = Column(DateTime, nullable=True)
    rejected_at = Column(DateTime, nullable=True)
    
    # Relationships
    job = relationship("Job", back_populates="quotes")
    trader = relationship("TraderProfile", back_populates="quotes")