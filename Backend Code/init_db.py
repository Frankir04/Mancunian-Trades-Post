"""
Database initialization and setup for Mancunian Trades Post
"""
import os
from sqlalchemy import create_engine, text
from sqlalchemy.orm import sessionmaker
from datetime import datetime, timedelta
import logging
from dotenv import load_dotenv

from app.database import Base, User, TraderProfile, Job, Quote, Review, Subscription
from app.services.auth import get_password_hash

# Load environment variables
load_dotenv()

logger = logging.getLogger(__name__)

def init_database():
    """Initialize the database with tables and sample data"""
    
    # Get database URL from environment or use default SQLite URL
    database_url = os.getenv("DATABASE_URL", "sqlite:///./data/mancunian_trades.db")
    
    # Create data directory if it doesn't exist
    data_dir = os.path.join(os.path.dirname(os.path.abspath(__file__)), "data")
    if not os.path.exists(data_dir):
        os.makedirs(data_dir)
    
    # Create engine and session
    engine = create_engine(database_url, connect_args={"check_same_thread": False})
    
    # Create all tables
    Base.metadata.create_all(bind=engine)
    logger.info("Database tables created successfully")
    
    # Create session
    SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
    db = SessionLocal()
    
    try:
        # Check if data already exists
        existing_user = db.query(User).first()
        if existing_user:
            logger.info("Sample data already exists, skipping initialization")
            return database_url
        
        # Create sample users
        users_data = [
            {
                "email": "customer@example.com",
                "username": "sarah_johnson",
                "hashed_password": get_password_hash("Customer123!"),
                "full_name": "Sarah Johnson",
                "role": "homeowner",
            },
            {
                "email": "trader@example.com",
                "username": "mike_plumber",
                "hashed_password": get_password_hash("Trader123!"),
                "full_name": "Mike Thompson",
                "role": "trader",
            },
            {
                "email": "admin@example.com",
                "username": "admin_user",
                "hashed_password": get_password_hash("Admin123!"),
                "full_name": "Admin User",
                "role": "admin",
            }
        ]
        
        created_users = {}
        for user_data in users_data:
            user = User(**user_data)
            db.add(user)
            db.flush()  # Get the ID after adding
            created_users[user_data["role"]] = user
        
        # Create trader profile
        trader_profile = TraderProfile(
            user_id=created_users["trader"].id,
            business_name="Thompson Plumbing & Heating",
            description="Professional plumbing and heating services in Greater Manchester",
            trades=["plumbing", "heating", "bathroom_installation"],
            service_areas=["M1", "M2", "M3", "M4", "M5"],
            coverage_radius_km=25,
            hourly_rate=65.0,
            verification_status="verified",
            avg_rating=4.8,
            total_reviews=78,
            total_jobs_completed=156,
            subscription_tier="professional",
            profile_photo_url="https://example.com/profile.jpg",
            portfolio_images=["https://example.com/work1.jpg", "https://example.com/work2.jpg"]
        )
        db.add(trader_profile)
        db.flush()
        
        # Create sample jobs
        jobs_data = [
            {
                "customer_id": created_users["homeowner"].id,
                "title": "Kitchen Renovation - Complete Refit",
                "description": "Looking for a skilled tradesperson to completely renovate our kitchen. Includes plumbing, electrical, tiling, and carpentry work.",
                "trade_category": "plumbing",
                "address": "15 Albert Square, Manchester",
                "postcode": "M2 6LA",
                "budget_min": 8000.0,
                "budget_max": 12000.0,
                "urgency": "medium",
                "status": "open",
                "photos": ["https://example.com/kitchen1.jpg", "https://example.com/kitchen2.jpg"]
            },
            {
                "customer_id": created_users["homeowner"].id,
                "title": "Emergency Boiler Repair",
                "description": "Urgent boiler repair needed - no heating or hot water. Modern Vaillant boiler, suspected pump failure.",
                "trade_category": "heating",
                "address": "42 Deansgate, Manchester",
                "postcode": "M3 2AY",
                "budget_min": 200.0,
                "budget_max": 500.0,
                "urgency": "emergency",
                "status": "open"
            }
        ]
        
        created_jobs = []
        for job_data in jobs_data:
            job = Job(**job_data)
            db.add(job)
            db.flush()
            created_jobs.append(job)
        
        # Create sample quotes
        quote_data = {
            "job_id": created_jobs[0].id,
            "trader_id": trader_profile.id,
            "items": [
                {"description": "New kitchen plumbing", "cost": 2500.0},
                {"description": "Fixtures and fittings", "cost": 1500.0},
                {"description": "Labor (40 hours)", "cost": 2600.0}
            ],
            "labor_hours": 40,
            "labor_rate": 65.0,
            "materials_cost": 4000.0,
            "total_amount": 6600.0,
            "status": "sent",
            "valid_until": datetime.utcnow() + timedelta(days=7),
            "notes": "Including all materials and labor for complete kitchen renovation"
        }
        quote = Quote(**quote_data)
        db.add(quote)
        db.flush()
        
        # Create sample review
        review_data = {
            "job_id": created_jobs[0].id,
            "reviewer_id": created_users["homeowner"].id,
            "trader_id": trader_profile.id,
            "rating": 5,
            "title": "Excellent Kitchen Renovation",
            "comment": "Mike did an amazing job renovating our kitchen. Professional, punctual, and the quality of work was outstanding.",
            "is_verified": True,
            "is_public": True
        }
        review = Review(**review_data)
        db.add(review)
        
        # Create subscription
        subscription_data = {
            "trader_id": trader_profile.id,
            "stripe_customer_id": "cus_example",
            "stripe_subscription_id": "sub_example",
            "tier": "professional",
            "status": "active",
            "current_period_start": datetime.utcnow(),
            "current_period_end": datetime.utcnow() + timedelta(days=30),
            "leads_this_month": 25,
            "leads_limit": 50
        }
        subscription = Subscription(**subscription_data)
        db.add(subscription)
        
        # Commit all changes
        db.commit()
        logger.info("Sample data created successfully")
        
        return database_url
        
    except Exception as e:
        logger.error(f"Database initialization failed: {str(e)}")
        db.rollback()
        raise
    finally:
        db.close()

if __name__ == "__main__":
    logging.basicConfig(level=logging.INFO)
    db_url = init_database()
    print(f"Database initialized successfully at: {db_url}")