"""
Simplified main app that works without complex database setup
"""
from fastapi import FastAPI, HTTPException, Request, Depends, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from pydantic import BaseModel
from typing import List, Dict, Any, Optional
import json
import os
from datetime import datetime, timedelta
import logging

# Setup logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

# Create FastAPI app
app = FastAPI(
    title="Mancunian Trades Post API",
    description="Professional trades matching platform for Manchester",
    version="1.0.0"
)

# Add CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:3000",
        "http://localhost:3001", 
        "http://localhost:3002",
        "http://localhost:3003",
        "http://localhost:3004",
        "http://localhost:3005",
        "http://localhost:3006"
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Security
security = HTTPBearer()

# In-memory data store for development
users_db = {
    "trader@example.com": {
        "user_id": "user_trader_001",
        "email": "trader@example.com", 
        "password_hash": "$2b$12$example", # In real app, use proper hashing
        "full_name": "Mike Thompson",
        "role": "trader",
        "phone": "07987654321",
        "is_active": True,
        "trader_profile": {
            "business_name": "Thompson Plumbing & Heating",
            "trades": ["plumbing", "heating"],
            "hourly_rate": 65.0,
            "verification_status": "verified",
            "subscription_tier": "professional",
            "avg_rating": 4.8,
            "total_jobs": 156
        }
    },
    "customer@example.com": {
        "user_id": "user_customer_001",
        "email": "customer@example.com",
        "password_hash": "$2b$12$example",
        "full_name": "Sarah Johnson", 
        "role": "user",
        "phone": "07912345678",
        "is_active": True
    }
}

leads_db = [
    {
        "id": "lead_001",
        "title": "Kitchen Renovation - Complete Refit",
        "description": "Looking for a skilled tradesperson to completely renovate our kitchen. Includes plumbing, electrical, tiling, and carpentry work.",
        "category": "plumbing",
        "address": "15 Albert Square",
        "postcode": "M2 6LA",
        "budget_range": "£8,000 - £12,000",
        "urgency": "medium",
        "match_score": 92.5,
        "customer_name": "Sarah Johnson",
        "contact_phone": "Contact after expressing interest",
        "created_at": "2025-09-23T10:30:00Z",
        "expires_at": "2025-09-30T10:30:00Z",
        "photos": []
    },
    {
        "id": "lead_002",
        "title": "Emergency Boiler Repair", 
        "description": "Urgent boiler repair needed - no heating or hot water. Modern Vaillant boiler, suspected pump failure.",
        "category": "heating",
        "address": "42 Deansgate",
        "postcode": "M3 2AY",
        "budget_range": "£200 - £500",
        "urgency": "emergency",
        "match_score": 88.1,
        "customer_name": "Mike Thompson",
        "contact_phone": "Contact after expressing interest",
        "created_at": "2025-09-23T08:15:00Z",
        "expires_at": "2025-09-24T08:15:00Z",
        "photos": []
    },
    {
        "id": "lead_003",
        "title": "Bathroom Installation",
        "description": "New bathroom suite installation in Victorian terrace. All fixtures provided, need skilled fitter.",
        "category": "plumbing", 
        "address": "78 Oxford Road",
        "postcode": "M1 5NH",
        "budget_range": "£1,500 - £2,500",
        "urgency": "low",
        "match_score": 75.3,
        "customer_name": "Emma Wilson",
        "contact_phone": "Contact after expressing interest",
        "created_at": "2025-09-23T14:20:00Z",
        "expires_at": "2025-09-30T14:20:00Z",
        "photos": []
    }
]

quotes_stats = {
    "total_quotes": 156,
    "pending_quotes": 23,
    "accepted_quotes": 98,
    "active_jobs": 12,
    "completed_jobs": 86,
    "total_revenue": 28450.75,
    "success_rate": 62.8,
    "average_response_time": 4.2
}

# Pydantic models
class LoginRequest(BaseModel):
    email: str
    password: str

class LoginResponse(BaseModel):
    access_token: str
    token_type: str
    user: Dict[str, Any]

# Helper functions
async def get_current_user(credentials: HTTPAuthorizationCredentials = Depends(security)):
    """Get current user from token (simplified for development)"""
    
    # In development, return default trader user
    return users_db["trader@example.com"]

# Routes
@app.get("/")
async def root():
    return {
        "message": "Mancunian Trades Post API - Ready for business!",
        "status": "healthy",
        "version": "1.0.0"
    }

@app.get("/api/health")
async def health_check():
    return {
        "status": "healthy",
        "message": "All systems operational",
        "features": [
            "User Authentication",
            "Lead Management", 
            "AI Matching",
            "Quote System",
            "Subscriptions",
            "Reviews"
        ],
        "timestamp": datetime.utcnow().isoformat(),
        "database": "In-memory (development)",
        "environment": "development"
    }

@app.post("/api/auth/login", response_model=LoginResponse)
async def login(login_request: LoginRequest):
    """Login endpoint"""
    
    user = users_db.get(login_request.email)
    
    if not user:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid credentials"
        )
    
    # In production, verify password hash
    # For development, accept any password
    
    return LoginResponse(
        access_token=f"dev_token_{user['user_id']}",
        token_type="bearer",
        user={
            "user_id": user["user_id"],
            "email": user["email"],
            "full_name": user["full_name"],
            "role": user["role"]
        }
    )

@app.get("/api/auth/me")
async def get_current_user_info(current_user: Dict = Depends(get_current_user)):
    """Get current user information"""
    return current_user

@app.get("/api/leads/available")
async def get_available_leads(current_user: Dict = Depends(get_current_user)):
    """Get available leads for the current trader"""
    
    if current_user["role"] != "trader":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Only traders can access leads"
        )
    
    return leads_db

@app.post("/api/leads/interact")
async def interact_with_lead(
    lead_id: str,
    action: str,
    current_user: Dict = Depends(get_current_user)
):
    """Record interaction with a lead"""
    
    if action == "contacted":
        # Find the lead and reveal contact details
        for lead in leads_db:
            if lead["id"] == lead_id:
                return {
                    "message": "Contact details revealed",
                    "customer_name": lead["customer_name"],
                    "customer_phone": users_db["customer@example.com"]["phone"]
                }
    
    return {"message": f"Interaction '{action}' recorded successfully"}

@app.get("/api/quotes/stats")
async def get_quotes_statistics(current_user: Dict = Depends(get_current_user)):
    """Get quotes statistics for the current trader"""
    return quotes_stats

@app.get("/api/subscriptions/current")
async def get_current_subscription(current_user: Dict = Depends(get_current_user)):
    """Get current subscription information"""
    
    if current_user["role"] == "trader":
        profile = current_user.get("trader_profile", {})
        tier = profile.get("subscription_tier", "free")
        
        tier_limits = {
            "free": {"leads": 0, "features": ["Basic profile"]},
            "starter": {"leads": 10, "features": ["10 leads/month", "Basic matching"]},
            "professional": {"leads": 50, "features": ["50 leads/month", "AI matching", "Priority support"]},
            "premium": {"leads": 100, "features": ["100 leads/month", "Advanced AI", "Priority support", "Analytics"]}
        }
        
        limits = tier_limits.get(tier, tier_limits["free"])
        
        return {
            "tier": tier,
            "status": "active",
            "leads_remaining": 47 if tier != "free" else 0,
            "leads_limit": limits["leads"],
            "next_billing": "2025-10-23",
            "features": limits["features"]
        }
    
    return {"tier": "none", "status": "none"}

@app.get("/api/leads/stats")
async def get_lead_statistics(current_user: Dict = Depends(get_current_user)):
    """Get lead statistics for the current trader"""
    
    return {
        "leads_this_month": 24,
        "leads_contacted": 18,
        "quotes_sent": 12,
        "jobs_won": 8,
        "win_rate": 66.7,
        "average_job_value": 485.50,
        "total_earnings": 3884.00,
        "response_time_avg": 2.3
    }

# Exception handlers
@app.exception_handler(Exception)
async def global_exception_handler(request: Request, exc: Exception):
    logger.error(f"Unhandled exception: {exc}", exc_info=True)
    
    return {
        "error": "Internal Server Error", 
        "message": "An unexpected error occurred",
        "timestamp": datetime.utcnow().isoformat()
    }

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8003)