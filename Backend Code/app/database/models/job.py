"""
Job model for trade jobs/projects
"""
from sqlalchemy import Column, String, Float, Boolean, DateTime, ForeignKey, JSON, Text, Enum as SQLEnum
from sqlalchemy.sql import func
from sqlalchemy.orm import relationship
import enum
from ..database import Base

class JobStatus(str, enum.Enum):
    OPEN = "open"  # Job posted, accepting quotes
    IN_PROGRESS = "in_progress"  # Quote accepted, work started
    COMPLETED = "completed"  # Work finished
    CANCELLED = "cancelled"  # Job cancelled
    DISPUTED = "disputed"  # Payment or work disputed

class JobPriority(str, enum.Enum):
    LOW = "low"
    MEDIUM = "medium"
    HIGH = "high"
    EMERGENCY = "emergency"

class Job(Base):
    __tablename__ = "jobs"
    
    id = Column(String, primary_key=True, index=True)
    customer_id = Column(String, ForeignKey("users.id"), nullable=False)
    
    # Job Details
    title = Column(String, nullable=False)
    description = Column(Text, nullable=False)
    trade_type = Column(String, nullable=False)
    priority = Column(SQLEnum(JobPriority), nullable=False, default=JobPriority.MEDIUM)
    
    # Location
    postcode = Column(String, nullable=False)
    address = Column(String, nullable=False)
    
    # Requirements
    required_skills = Column(JSON, nullable=True)  # Array of required skills/certifications
    budget_range = Column(JSON, nullable=True)  # {min: float, max: float}
    
    # Scheduling
    preferred_start_date = Column(DateTime, nullable=True)
    preferred_completion_date = Column(DateTime, nullable=True)
    actual_start_date = Column(DateTime, nullable=True)
    actual_completion_date = Column(DateTime, nullable=True)
    
    # Status and tracking
    status = Column(SQLEnum(JobStatus), nullable=False, default=JobStatus.OPEN)
    is_active = Column(Boolean, default=True)
    view_count = Column(Float, default=0)
    quote_count = Column(Float, default=0)
    
    # Media
    photos = Column(JSON, nullable=True)  # Array of photo URLs
    documents = Column(JSON, nullable=True)  # Array of document URLs
    
    # AI Analysis
    complexity_score = Column(Float, nullable=True)
    estimated_duration = Column(Float, nullable=True)  # Days
    risk_factors = Column(JSON, nullable=True)  # Array of risk factors
    
    created_at = Column(DateTime, default=func.now())
    updated_at = Column(DateTime, default=func.now(), onupdate=func.now())
    
    # Relationships
    customer = relationship("User", back_populates="jobs")
    quotes = relationship("Quote", back_populates="job")
    reviews = relationship("Review", back_populates="job")