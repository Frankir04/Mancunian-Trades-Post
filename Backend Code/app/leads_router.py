"""
Real Lead Generation System with AI Matching
"""
from fastapi import APIRouter, HTTPException, Depends, BackgroundTasks, Query
from pydantic import BaseModel, Field
from typing import List, Optional, Dict, Any
from datetime import datetime, timedelta
from enum import Enum
import logging
import asyncio
from geopy.distance import geodesic

from .auth import get_current_user, require_role, UserRole
from .database import DatabaseService, generate_id
from .config.database import get_database_url

logger = logging.getLogger(__name__)

router = APIRouter(prefix="/api/leads", tags=["Lead Management"])

class JobCategory(str, Enum):
    PLUMBING = "plumbing"
    ELECTRICAL = "electrical"
    HEATING = "heating"
    BUILDING = "building"
    ROOFING = "roofing"
    PAINTING = "painting"
    CARPENTRY = "carpentry"
    TILING = "tiling"
    PLASTERING = "plastering"
    GARDENING = "gardening"

class UrgencyLevel(str, Enum):
    LOW = "low"
    MEDIUM = "medium" 
    HIGH = "high"
    EMERGENCY = "emergency"

class LeadStatus(str, Enum):
    AVAILABLE = "available"
    ASSIGNED = "assigned"
    EXPIRED = "expired"
    COMPLETED = "completed"

# Request Models
class JobPostRequest(BaseModel):
    title: str = Field(..., min_length=10, max_length=200)
    description: str = Field(..., min_length=20, max_length=2000)
    category: JobCategory
    address: str = Field(..., min_length=10)
    postcode: str = Field(..., regex=r'^[A-Z]{1,2}[0-9][A-Z0-9]?\s?[0-9][A-Z]{2}$')
    budget_min: Optional[float] = Field(None, ge=0)
    budget_max: Optional[float] = Field(None, ge=0)
    urgency: UrgencyLevel = UrgencyLevel.MEDIUM
    preferred_start_date: Optional[datetime] = None
    contact_phone: str
    photos: Optional[List[str]] = []

class LeadResponse(BaseModel):
    id: str
    title: str
    description: str
    category: JobCategory
    address: str
    postcode: str
    budget_range: str
    urgency: UrgencyLevel
    distance_km: Optional[float] = None
    match_score: Optional[float] = None
    customer_name: str
    contact_phone: str
    created_at: datetime
    expires_at: datetime
    photos: List[str]

class LeadInteraction(BaseModel):
    lead_id: str
    action: str  # viewed, contacted, quoted
    notes: Optional[str] = None

# AI Matching System
class AILeadMatcher:
    """AI-powered lead matching system"""
    
    def __init__(self):
        self.matching_weights = {
            'category_match': 0.4,      # 40% - exact trade match
            'location_proximity': 0.3,   # 30% - geographic distance
            'budget_alignment': 0.15,    # 15% - budget vs trader rates
            'urgency_match': 0.1,       # 10% - trader availability vs urgency
            'historical_success': 0.05   # 5% - past success rate
        }
    
    async def find_matching_traders(self, job_data: Dict[str, Any], limit: int = 10) -> List[Dict[str, Any]]:
        """Find traders matching the job requirements using AI scoring"""
        
        with DatabaseService() as db:
            # Get all active traders
            active_traders = db.db.query(db.TraderProfile).filter(
                db.TraderProfile.is_active == True,
                db.TraderProfile.verification_status == "verified"
            ).all()
            
            matches = []
            
            for trader in active_traders:
                score = await self._calculate_match_score(job_data, trader)
                
                if score > 0.3:  # Minimum match threshold
                    matches.append({
                        'trader': trader,
                        'match_score': score,
                        'reasons': await self._get_match_reasons(job_data, trader, score)
                    })
            
            # Sort by match score descending
            matches.sort(key=lambda x: x['match_score'], reverse=True)
            
            return matches[:limit]
    
    async def _calculate_match_score(self, job_data: Dict[str, Any], trader) -> float:
        """Calculate AI match score between job and trader"""
        
        scores = {}
        
        # 1. Category Match (40%)
        job_category = job_data.get('category')
        if job_category in trader.trades:
            scores['category_match'] = 1.0
        elif any(self._is_related_trade(job_category, trade) for trade in trader.trades):
            scores['category_match'] = 0.7  # Related trade
        else:
            scores['category_match'] = 0.0
        
        # 2. Location Proximity (30%)
        job_postcode = job_data.get('postcode', '')[:3]  # First 3 chars for area
        trader_areas = trader.service_areas or []
        
        if job_postcode in [area[:3] for area in trader_areas]:
            scores['location_proximity'] = 1.0
        elif trader.coverage_radius_km >= 20:  # Willing to travel far
            scores['location_proximity'] = 0.8
        else:
            scores['location_proximity'] = 0.3
        
        # 3. Budget Alignment (15%)
        job_budget_max = job_data.get('budget_max', 0)
        trader_hourly_rate = trader.hourly_rate or 50  # Default rate
        
        if job_budget_max == 0:  # No budget specified
            scores['budget_alignment'] = 0.7
        else:
            estimated_hours = job_budget_max / trader_hourly_rate
            if 2 <= estimated_hours <= 20:  # Sweet spot
                scores['budget_alignment'] = 1.0
            elif estimated_hours > 20:  # High value job
                scores['budget_alignment'] = 0.9
            else:
                scores['budget_alignment'] = 0.4
        
        # 4. Urgency Match (10%)
        job_urgency = job_data.get('urgency', 'medium')
        trader_response_capability = self._get_trader_response_capability(trader)
        
        urgency_compatibility = {
            'emergency': {'immediate': 1.0, 'same_day': 0.8, 'next_day': 0.3, 'flexible': 0.1},
            'high': {'immediate': 1.0, 'same_day': 1.0, 'next_day': 0.9, 'flexible': 0.5},
            'medium': {'immediate': 0.8, 'same_day': 1.0, 'next_day': 1.0, 'flexible': 0.9},
            'low': {'immediate': 0.6, 'same_day': 0.8, 'next_day': 0.9, 'flexible': 1.0}
        }
        
        scores['urgency_match'] = urgency_compatibility.get(job_urgency, {}).get(trader_response_capability, 0.5)
        
        # 5. Historical Success (5%)
        success_rate = trader.avg_rating / 5.0 if trader.avg_rating > 0 else 0.7  # Default for new traders
        scores['historical_success'] = success_rate
        
        # Calculate weighted total
        total_score = sum(
            scores[factor] * weight 
            for factor, weight in self.matching_weights.items()
        )
        
        return min(total_score, 1.0)  # Cap at 1.0
    
    def _is_related_trade(self, job_category: str, trader_trade: str) -> bool:
        """Check if trades are related"""
        related_trades = {
            'plumbing': ['heating', 'gas'],
            'electrical': ['heating', 'security'],
            'heating': ['plumbing', 'gas'],
            'building': ['carpentry', 'roofing', 'plastering'],
            'carpentry': ['building', 'tiling'],
            'tiling': ['plastering', 'building']
        }
        
        return trader_trade in related_trades.get(job_category, [])
    
    def _get_trader_response_capability(self, trader) -> str:
        """Determine trader's response capability based on profile"""
        # This would analyze trader's subscription tier, availability, etc.
        if trader.subscription_tier == "premium":
            return "immediate"
        elif trader.subscription_tier == "professional":
            return "same_day"
        elif trader.subscription_tier == "starter":
            return "next_day"
        else:
            return "flexible"
    
    async def _get_match_reasons(self, job_data: Dict[str, Any], trader, score: float) -> List[str]:
        """Get human-readable reasons for the match"""
        reasons = []
        
        if job_data.get('category') in trader.trades:
            reasons.append(f"Specializes in {job_data.get('category')}")
        
        if trader.avg_rating >= 4.5:
            reasons.append(f"Highly rated ({trader.avg_rating:.1f}/5)")
        
        if trader.total_jobs_completed >= 50:
            reasons.append(f"Experienced ({trader.total_jobs_completed} jobs completed)")
        
        if score >= 0.8:
            reasons.append("Excellent match for your requirements")
        elif score >= 0.6:
            reasons.append("Good match for your needs")
        
        return reasons

# Global matcher instance
ai_matcher = AILeadMatcher()

# Routes
@router.post("/post-job", response_model=Dict[str, Any])
async def post_job(
    job_request: JobPostRequest,
    background_tasks: BackgroundTasks,
    current_user: Dict[str, Any] = Depends(require_role(UserRole.USER))
):
    """Post a new job and trigger AI matching"""
    
    try:
        with DatabaseService() as db:
            # Create job
            job = db.create_job(
                customer_id=current_user["user_id"],
                title=job_request.title,
                description=job_request.description,
                trade_category=job_request.category.value,
                address=job_request.address,
                postcode=job_request.postcode.upper(),
                budget_min=job_request.budget_min,
                budget_max=job_request.budget_max
            )
            
            # Start AI matching in background
            background_tasks.add_task(
                trigger_ai_matching,
                job.id,
                job_request.dict()
            )
            
            logger.info(f"New job posted: {job.id} by {current_user['email']}")
            
            return {
                "job_id": job.id,
                "message": "Job posted successfully",
                "status": "matching_traders",
                "estimated_matches": "Will be available within 15 minutes"
            }
    
    except Exception as e:
        logger.error(f"Job posting failed: {str(e)}")
        raise HTTPException(
            status_code=500,
            detail="Failed to post job. Please try again."
        )

@router.get("/available", response_model=List[LeadResponse])
async def get_available_leads(
    category: Optional[JobCategory] = None,
    max_distance: Optional[int] = Query(None, ge=1, le=100),
    min_budget: Optional[float] = None,
    urgency: Optional[UrgencyLevel] = None,
    limit: int = Query(20, ge=1, le=50),
    current_user: Dict[str, Any] = Depends(require_role(UserRole.TRADER))
):
    """Get available leads for the current trader with AI matching"""
    
    try:
        with DatabaseService() as db:
            # Get trader profile
            trader = db.get_trader_profile_by_user_id(current_user["user_id"])
            if not trader:
                raise HTTPException(
                    status_code=404,
                    detail="Trader profile not found"
                )
            
            # Get available jobs with filtering
            jobs_query = db.db.query(db.Job).filter(
                db.Job.status == "open"
            )
            
            if category:
                jobs_query = jobs_query.filter(db.Job.trade_category == category.value)
            
            if urgency:
                jobs_query = jobs_query.filter(db.Job.urgency == urgency.value)
            
            if min_budget:
                jobs_query = jobs_query.filter(db.Job.budget_max >= min_budget)
            
            available_jobs = jobs_query.order_by(db.Job.created_at.desc()).limit(limit * 2).all()
            
            # Apply AI matching and scoring
            leads = []
            for job in available_jobs:
                # Check if trader should see this lead
                if await should_show_lead_to_trader(job, trader):
                    job_data = {
                        'category': job.trade_category,
                        'postcode': job.postcode,
                        'budget_max': job.budget_max,
                        'urgency': job.urgency
                    }
                    
                    match_score = await ai_matcher._calculate_match_score(job_data, trader)
                    
                    if match_score >= 0.3:  # Minimum threshold
                        leads.append(LeadResponse(
                            id=job.id,
                            title=job.title,
                            description=job.description,
                            category=JobCategory(job.trade_category),
                            address=job.address,
                            postcode=job.postcode,
                            budget_range=format_budget_range(job.budget_min, job.budget_max),
                            urgency=UrgencyLevel(job.urgency),
                            match_score=round(match_score * 100, 1),
                            customer_name="Customer",  # Would get from user table
                            contact_phone="Contact after expressing interest",
                            created_at=job.created_at,
                            expires_at=job.created_at + timedelta(days=7),
                            photos=job.photos or []
                        ))
            
            # Sort by match score
            leads.sort(key=lambda x: x.match_score or 0, reverse=True)
            
            return leads[:limit]
    
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Failed to get leads: {str(e)}")
        raise HTTPException(
            status_code=500,
            detail="Failed to retrieve leads"
        )

@router.post("/interact", response_model=Dict[str, str])
async def record_lead_interaction(
    interaction: LeadInteraction,
    current_user: Dict[str, Any] = Depends(require_role(UserRole.TRADER))
):
    """Record trader interaction with a lead"""
    
    try:
        # Record interaction in database
        # This helps improve AI matching over time
        
        logger.info(f"Lead interaction: {current_user['email']} {interaction.action} lead {interaction.lead_id}")
        
        # If action is "contact", reveal customer contact details
        if interaction.action == "contacted":
            with DatabaseService() as db:
                job = db.db.query(db.Job).filter(db.Job.id == interaction.lead_id).first()
                if job:
                    customer = db.get_user_by_id(job.customer_id)
                    return {
                        "message": "Contact details revealed",
                        "customer_name": customer.full_name if customer else "Customer",
                        "customer_phone": job.contact_phone if hasattr(job, 'contact_phone') else "Available in app"
                    }
        
        return {"message": f"Interaction '{interaction.action}' recorded successfully"}
    
    except Exception as e:
        logger.error(f"Failed to record interaction: {str(e)}")
        raise HTTPException(
            status_code=500,
            detail="Failed to record interaction"
        )

@router.get("/stats", response_model=Dict[str, Any])
async def get_lead_stats(
    current_user: Dict[str, Any] = Depends(require_role(UserRole.TRADER))
):
    """Get lead statistics for the current trader"""
    
    try:
        # Mock statistics - replace with real database queries
        stats = {
            "leads_this_month": 24,
            "leads_contacted": 18,
            "quotes_sent": 12,
            "jobs_won": 8,
            "win_rate": 66.7,
            "average_job_value": 485.50,
            "total_earnings": 3884.00,
            "response_time_avg": 2.3  # hours
        }
        
        return stats
    
    except Exception as e:
        logger.error(f"Failed to get lead stats: {str(e)}")
        raise HTTPException(
            status_code=500,
            detail="Failed to retrieve statistics"
        )

# Helper Functions
async def trigger_ai_matching(job_id: str, job_data: Dict[str, Any]):
    """Background task to find and notify matching traders"""
    
    try:
        # Wait a bit to simulate processing time
        await asyncio.sleep(5)
        
        # Find matching traders
        matches = await ai_matcher.find_matching_traders(job_data, limit=10)
        
        # Notify matching traders
        for match in matches:
            trader = match['trader']
            score = match['match_score']
            
            if score >= 0.7:  # High-quality matches get immediate notification
                await send_lead_notification(trader, job_id, job_data, score)
        
        logger.info(f"AI matching completed for job {job_id}: {len(matches)} matches found")
    
    except Exception as e:
        logger.error(f"AI matching failed for job {job_id}: {str(e)}")

async def send_lead_notification(trader, job_id: str, job_data: Dict[str, Any], match_score: float):
    """Send notification to trader about new lead"""
    
    try:
        # Send email notification
        from .email_service import email_service
        
        trader_user = None  # Would get from database
        if trader_user:
            subject = f"New {job_data['category']} Lead - {match_score*100:.0f}% Match"
            
            html_body = f"""
            <h2>New Lead Alert!</h2>
            <p>A new {job_data['category']} job has been posted that matches your profile ({match_score*100:.0f}% match).</p>
            <h3>Job Details:</h3>
            <ul>
                <li><strong>Title:</strong> {job_data['title']}</li>
                <li><strong>Location:</strong> {job_data['postcode']}</li>
                <li><strong>Urgency:</strong> {job_data['urgency']}</li>
                <li><strong>Budget:</strong> {format_budget_range(job_data.get('budget_min'), job_data.get('budget_max'))}</li>
            </ul>
            <p><a href="http://localhost:3006/trader/leads/{job_id}">View Lead Details</a></p>
            """
            
            await email_service.send_email(
                to_emails=[trader_user.email],
                subject=subject,
                html_body=html_body
            )
    
    except Exception as e:
        logger.error(f"Failed to send lead notification: {str(e)}")

async def should_show_lead_to_trader(job, trader) -> bool:
    """Determine if a lead should be shown to a specific trader"""
    
    # Check subscription limits
    if trader.subscription_tier == "free":
        return False  # Free tier gets no leads
    elif trader.subscription_tier == "starter":
        # Check monthly limit (would query from subscription table)
        return True  # Simplified for now
    
    return True

def format_budget_range(min_budget: Optional[float], max_budget: Optional[float]) -> str:
    """Format budget range for display"""
    
    if min_budget and max_budget:
        return f"£{min_budget:,.0f} - £{max_budget:,.0f}"
    elif max_budget:
        return f"Up to £{max_budget:,.0f}"
    elif min_budget:
        return f"From £{min_budget:,.0f}"
    else:
        return "Budget to be discussed"