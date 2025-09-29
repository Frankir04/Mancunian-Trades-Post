"""
Simple backend test server to test our API endpoints without full setup
"""
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
import logging

# Setup logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

# Create simple FastAPI app for testing
app = FastAPI(
    title="Mancunian Trades Post - Test API",
    description="Test API server for development",
    version="1.0.0"
)

# Add CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3006", "http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/")
async def root():
    return {"message": "Mancunian Trades Post Test API - Ready for business!"}

@app.get("/api/health")
async def health_check():
    return {
        "status": "healthy",
        "message": "Test API server running",
        "features": [
            "User Authentication",
            "Lead Management", 
            "AI Matching",
            "Quote System",
            "Subscriptions",
            "Reviews"
        ],
        "timestamp": "2024-01-01T00:00:00Z"
    }

@app.get("/api/quotes/stats")
async def get_quotes_stats():
    """Mock quotes statistics for frontend testing"""
    return {
        "total_quotes": 156,
        "pending_quotes": 23,
        "accepted_quotes": 98,
        "active_jobs": 12,
        "completed_jobs": 86,
        "total_revenue": 28450.75,
        "success_rate": 62.8,
        "average_response_time": 4.2
    }

@app.get("/api/leads/available")
async def get_available_leads():
    """Mock leads for frontend testing"""
    return [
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
            "created_at": "2024-01-01T10:30:00Z",
            "expires_at": "2024-01-08T10:30:00Z",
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
            "created_at": "2024-01-01T08:15:00Z",
            "expires_at": "2024-01-02T08:15:00Z",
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
            "created_at": "2024-01-01T14:20:00Z",
            "expires_at": "2024-01-08T14:20:00Z", 
            "photos": []
        }
    ]

@app.get("/api/auth/me")
async def get_current_user():
    """Mock current user for frontend testing"""
    return {
        "user_id": "user_test_001",
        "email": "test@trader.com",
        "full_name": "Test Trader",
        "role": "trader",
        "is_active": True,
        "trader_profile": {
            "business_name": "Test Trades Ltd",
            "trades": ["plumbing", "heating"],
            "verification_status": "verified",
            "subscription_tier": "professional",
            "avg_rating": 4.8,
            "total_jobs": 156
        }
    }

@app.post("/api/auth/login")
async def login():
    """Mock login for frontend testing"""
    return {
        "access_token": "mock_jwt_token_12345",
        "token_type": "bearer",
        "user": {
            "user_id": "user_test_001",
            "email": "test@trader.com",
            "full_name": "Test Trader",
            "role": "trader"
        }
    }

@app.get("/api/subscriptions/current")
async def get_current_subscription():
    """Mock subscription for frontend testing"""
    return {
        "tier": "professional",
        "status": "active",
        "leads_remaining": 47,
        "leads_limit": 50,
        "next_billing": "2024-02-01",
        "features": [
            "50 leads per month",
            "AI matching",
            "Priority support",
            "Advanced analytics"
        ]
    }

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8001)