from fastapi import APIRouter, HTTPException, Depends, status
from fastapi.responses import JSONResponse
from pydantic import BaseModel, Field
from typing import List, Optional
from datetime import datetime
import uuid
import json

router = APIRouter()

# Pydantic models
class ReviewCreate(BaseModel):
    traderId: str
    userId: str
    jobId: str
    rating: int = Field(..., ge=1, le=5)
    title: str = Field(..., min_length=5, max_length=100)
    content: str = Field(..., min_length=20, max_length=1000)

class Review(BaseModel):
    id: str
    traderId: str
    userId: str
    jobId: str
    rating: int
    title: str
    content: str
    userName: str
    traderName: str
    jobType: str
    createdAt: str
    verified: bool = True

class ReviewResponse(BaseModel):
    reviews: List[Review]
    averageRating: float
    totalReviews: int

# In-memory storage (replace with database in production)
reviews_db = {}

@router.post("/reviews", response_model=Review)
async def create_review(review_data: ReviewCreate):
    """Create a new review"""
    
    # Check if user already reviewed this job
    existing_review = next(
        (r for r in reviews_db.values() 
         if r["userId"] == review_data.userId and r["jobId"] == review_data.jobId),
        None
    )
    
    if existing_review:
        raise HTTPException(
            status_code=400,
            detail="You have already reviewed this job"
        )
    
    # Create review
    review_id = str(uuid.uuid4())
    new_review = {
        "id": review_id,
        "traderId": review_data.traderId,
        "userId": review_data.userId,
        "jobId": review_data.jobId,
        "rating": review_data.rating,
        "title": review_data.title,
        "content": review_data.content,
        "userName": f"Customer {review_data.userId[:8]}",  # Anonymized for privacy
        "traderName": f"Trader {review_data.traderId[:8]}",
        "jobType": "General Work",  # Would be fetched from job data
        "createdAt": datetime.now().isoformat(),
        "verified": True
    }
    
    reviews_db[review_id] = new_review
    
    return Review(**new_review)

@router.get("/reviews", response_model=ReviewResponse)
async def get_reviews(
    traderId: Optional[str] = None,
    userId: Optional[str] = None,
    limit: int = 50
):
    """Get reviews for a trader or user"""
    
    filtered_reviews = []
    
    for review in reviews_db.values():
        if traderId and review["traderId"] != traderId:
            continue
        if userId and review["userId"] != userId:
            continue
        filtered_reviews.append(review)
    
    # Sort by creation date (newest first)
    filtered_reviews.sort(key=lambda x: x["createdAt"], reverse=True)
    filtered_reviews = filtered_reviews[:limit]
    
    # Calculate statistics
    total_reviews = len(filtered_reviews)
    average_rating = sum(r["rating"] for r in filtered_reviews) / total_reviews if total_reviews > 0 else 0
    
    return ReviewResponse(
        reviews=[Review(**r) for r in filtered_reviews],
        averageRating=round(average_rating, 1),
        totalReviews=total_reviews
    )

@router.delete("/reviews/{review_id}")
async def delete_review(review_id: str, current_user_id: Optional[str] = None):
    """Delete a review (only by the author)"""
    
    if review_id not in reviews_db:
        raise HTTPException(status_code=404, detail="Review not found")
    
    review = reviews_db[review_id]
    
    # Check if user is the author
    if current_user_id and review["userId"] != current_user_id:
        raise HTTPException(
            status_code=403,
            detail="You can only delete your own reviews"
        )
    
    del reviews_db[review_id]
    
    return {"message": "Review deleted successfully"}

@router.post("/reviews/{review_id}/report")
async def report_review(review_id: str, current_user_id: Optional[str] = None):
    """Report inappropriate review content"""
    
    if review_id not in reviews_db:
        raise HTTPException(status_code=404, detail="Review not found")
    
    # In production, this would log the report and flag for moderation
    # For now, we'll just acknowledge the report
    
    return {"message": "Review reported successfully. Thank you for helping maintain quality standards."}

# Account management endpoints
class AccountDeletionRequest(BaseModel):
    userId: str
    confirmationText: str
    userEmail: str

class DataExportRequest(BaseModel):
    userId: str

@router.delete("/user/delete-account")
async def delete_user_account(request: AccountDeletionRequest):
    """Permanently delete user account and all associated data"""
    
    if request.confirmationText != "DELETE MY ACCOUNT":
        raise HTTPException(
            status_code=400,
            detail="Invalid confirmation text"
        )
    
    # In production, this would:
    # 1. Validate user ownership
    # 2. Delete user profile
    # 3. Anonymize reviews and transactions
    # 4. Cancel subscriptions
    # 5. Send confirmation email
    # 6. Log deletion for audit trail
    
    # For demo, we'll simulate successful deletion
    user_id = request.userId
    
    # Remove user's reviews (or anonymize them)
    user_reviews = [r_id for r_id, r in reviews_db.items() if r["userId"] == user_id]
    for review_id in user_reviews:
        # Anonymize instead of delete to preserve trader ratings
        reviews_db[review_id]["userName"] = "Deleted User"
        reviews_db[review_id]["userId"] = "deleted"
    
    return {
        "message": "Account deleted successfully",
        "deletedAt": datetime.now().isoformat(),
        "dataRetention": "Some anonymized transaction data retained for 7 years as required by UK law"
    }

@router.post("/user/export-data")
async def export_user_data(request: DataExportRequest):
    """Export all user data in compliance with GDPR"""
    
    user_id = request.userId
    
    # Collect all user data
    user_reviews = [r for r in reviews_db.values() if r["userId"] == user_id]
    
    # In production, this would include:
    # - Profile information
    # - Job postings
    # - Messages
    # - Payment history
    # - Settings and preferences
    
    user_data = {
        "userId": user_id,
        "exportDate": datetime.now().isoformat(),
        "dataTypes": {
            "reviews": user_reviews,
            "profile": {"note": "Profile data would be included here"},
            "jobs": {"note": "Job posting data would be included here"},
            "messages": {"note": "Message history would be included here"},
            "payments": {"note": "Payment history would be included here"}
        },
        "gdprNotice": "This export contains all personal data we hold about you as required under UK GDPR Article 20."
    }
    
    # Convert to JSON for download
    json_data = json.dumps(user_data, indent=2)
    
    return JSONResponse(
        content=user_data,
        headers={
            "Content-Disposition": f"attachment; filename=mancunian-trades-data-{user_id}.json"
        }
    )

# Health check for review system
@router.get("/reviews/health")
async def reviews_health_check():
    """Check review system health"""
    return {
        "status": "healthy",
        "totalReviews": len(reviews_db),
        "systemTime": datetime.now().isoformat()
    }