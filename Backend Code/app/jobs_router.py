"""
Jobs Router with WebSocket Integration
Handles job creation and broadcasts notifications to traders
"""

from fastapi import APIRouter, HTTPException, Depends, status
from pydantic import BaseModel, Field
from typing import Optional, List
from datetime import datetime
import uuid
import logging

from .websocket_manager import connection_manager
from .security import get_current_user, security_manager

logger = logging.getLogger(__name__)

router = APIRouter()

# Job models
class JobCreateRequest(BaseModel):
    title: str = Field(..., min_length=5, max_length=200, description="Job title")
    description: str = Field(..., min_length=10, max_length=2000, description="Detailed job description")
    category: str = Field(..., description="Job category (e.g., Plumbing, Electrical, etc.)")
    area: str = Field(..., description="Location area")
    budget: Optional[float] = Field(None, ge=0, description="Budget in GBP")
    urgency: str = Field("normal", description="Urgency level: low, normal, high, emergency")
    requirements: Optional[List[str]] = Field(default=[], description="Specific requirements")

class JobResponse(BaseModel):
    id: str
    title: str
    description: str
    category: str
    area: str
    budget: Optional[float]
    urgency: str
    status: str
    created_at: datetime
    homeowner_id: str
    requirements: List[str]

# In-memory job storage (replace with database in production)
jobs_storage: List[dict] = []

@router.post("/api/jobs", response_model=JobResponse)
async def create_job(
    job_data: JobCreateRequest,
    current_user: dict = Depends(get_current_user)
):
    """
    Create a new job and broadcast notification to all connected traders
    """
    try:
        # Verify user is a homeowner
        if current_user.get("role") not in ["homeowner", "admin"]:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Only homeowners can post jobs"
            )
        
        # Generate job ID
        job_id = str(uuid.uuid4())
        
        # Create job record
        job = {
            "id": job_id,
            "title": job_data.title,
            "description": job_data.description,
            "category": job_data.category,
            "area": job_data.area,
            "budget": job_data.budget,
            "urgency": job_data.urgency,
            "status": "open",
            "created_at": datetime.utcnow(),
            "homeowner_id": current_user.get("id", "unknown"),
            "homeowner_name": current_user.get("name", "Anonymous"),
            "requirements": job_data.requirements or []
        }
        
        # Store job (in production, save to database)
        jobs_storage.append(job)
        
        logger.info(f"New job created: {job_id} by {current_user.get('email', 'unknown')}")
        
        # Broadcast notification to connected traders via WebSocket
        await connection_manager.broadcast_job_notification(job, job_data.area)
        
        # Return job response
        return JobResponse(
            id=job["id"],
            title=job["title"],
            description=job["description"],
            category=job["category"],
            area=job["area"],
            budget=job["budget"],
            urgency=job["urgency"],
            status=job["status"],
            created_at=job["created_at"],
            homeowner_id=job["homeowner_id"],
            requirements=job["requirements"]
        )
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error creating job: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to create job"
        )

@router.get("/api/jobs", response_model=List[JobResponse])
async def get_jobs(
    area: Optional[str] = None,
    category: Optional[str] = None,
    status_filter: Optional[str] = "open",
    current_user: dict = Depends(get_current_user)
):
    """
    Get list of available jobs with optional filtering
    """
    try:
        # Filter jobs based on parameters
        filtered_jobs = jobs_storage.copy()
        
        if area:
            filtered_jobs = [job for job in filtered_jobs if job["area"].lower() == area.lower()]
        
        if category:
            filtered_jobs = [job for job in filtered_jobs if job["category"].lower() == category.lower()]
        
        if status_filter:
            filtered_jobs = [job for job in filtered_jobs if job["status"] == status_filter]
        
        # Convert to response format
        job_responses = []
        for job in filtered_jobs[-50:]:  # Limit to last 50 jobs
            job_responses.append(JobResponse(
                id=job["id"],
                title=job["title"],
                description=job["description"],
                category=job["category"],
                area=job["area"],
                budget=job["budget"],
                urgency=job["urgency"],
                status=job["status"],
                created_at=job["created_at"],
                homeowner_id=job["homeowner_id"],
                requirements=job["requirements"]
            ))
        
        return job_responses
        
    except Exception as e:
        logger.error(f"Error fetching jobs: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to fetch jobs"
        )

@router.get("/api/jobs/{job_id}", response_model=JobResponse)
async def get_job_by_id(
    job_id: str,
    current_user: dict = Depends(get_current_user)
):
    """
    Get specific job by ID
    """
    try:
        # Find job in storage
        job = None
        for stored_job in jobs_storage:
            if stored_job["id"] == job_id:
                job = stored_job
                break
        
        if not job:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Job not found"
            )
        
        return JobResponse(
            id=job["id"],
            title=job["title"],
            description=job["description"],
            category=job["category"],
            area=job["area"],
            budget=job["budget"],
            urgency=job["urgency"],
            status=job["status"],
            created_at=job["created_at"],
            homeowner_id=job["homeowner_id"],
            requirements=job["requirements"]
        )
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error fetching job {job_id}: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to fetch job"
        )

@router.post("/api/jobs/{job_id}/apply")
async def apply_to_job(
    job_id: str,
    current_user: dict = Depends(get_current_user)
):
    """
    Apply to a job (trader only)
    """
    try:
        # Verify user is a trader
        if current_user.get("role") != "trader":
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Only traders can apply to jobs"
            )
        
        # Find job
        job = None
        for stored_job in jobs_storage:
            if stored_job["id"] == job_id:
                job = stored_job
                break
        
        if not job:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Job not found"
            )
        
        if job["status"] != "open":
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Job is no longer available"
            )
        
        # In production, store application in database
        # For now, just log it
        logger.info(f"Trader {current_user.get('email')} applied to job {job_id}")
        
        return {
            "status": "success",
            "message": "Application submitted successfully",
            "job_id": job_id,
            "trader_id": current_user.get("id"),
            "timestamp": datetime.utcnow().isoformat()
        }
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error applying to job {job_id}: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to apply to job"
        )

# Add some mock jobs for testing
@router.post("/api/jobs/seed")
async def seed_jobs(current_user: dict = Depends(get_current_user)):
    """Add some mock jobs for testing (admin only)"""
    
    if current_user.get("role") != "admin":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Admin access required"
        )
    
    mock_jobs = [
        {
            "title": "Kitchen Tap Replacement",
            "description": "Need to replace a leaking kitchen tap. Standard fitting required.",
            "category": "Plumbing",
            "area": "Salford",
            "budget": 150,
            "urgency": "normal"
        },
        {
            "title": "Bathroom Tile Repair",
            "description": "Several tiles in bathroom need re-grouting and replacement.",
            "category": "Tiling", 
            "area": "Manchester",
            "budget": 300,
            "urgency": "low"
        },
        {
            "title": "Emergency Boiler Fix",
            "description": "Boiler stopped working, no heating or hot water. Urgent!",
            "category": "Heating",
            "area": "Oldham",
            "budget": 500,
            "urgency": "emergency"
        }
    ]
    
    created_jobs = []
    for job_data in mock_jobs:
        job_id = str(uuid.uuid4())
        job = {
            "id": job_id,
            "title": job_data["title"],
            "description": job_data["description"],
            "category": job_data["category"],
            "area": job_data["area"],
            "budget": job_data["budget"],
            "urgency": job_data["urgency"],
            "status": "open",
            "created_at": datetime.utcnow(),
            "homeowner_id": "seed_homeowner",
            "homeowner_name": "Test Homeowner",
            "requirements": []
        }
        
        jobs_storage.append(job)
        created_jobs.append(job_id)
        
        # Broadcast notification
        await connection_manager.broadcast_job_notification(job, job["area"])
    
    return {
        "status": "success",
        "message": f"Created {len(created_jobs)} mock jobs",
        "job_ids": created_jobs
    }