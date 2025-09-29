"""
Lead Interaction System - Allow traders to contact customers and express interest
"""
from fastapi import APIRouter, HTTPException, Depends, BackgroundTasks, File, UploadFile, Form
from pydantic import BaseModel
from typing import List, Optional, Dict, Any
from datetime import datetime
import os
import uuid
import logging

logger = logging.getLogger(__name__)

router = APIRouter(prefix="/api/leads", tags=["Lead Interactions"])

# Enhanced data storage for lead interactions
lead_interactions_db = {}
contact_reveals_db = {}

class LeadInteractionRequest(BaseModel):
    lead_id: str
    action: str  # 'viewed', 'interested', 'contacted', 'quoted'
    message: Optional[str] = None
    quote_amount: Optional[float] = None
    availability: Optional[str] = None

class ContactRevealResponse(BaseModel):
    success: bool
    customer_name: str
    customer_phone: str
    customer_email: str
    project_details: Dict[str, Any]
    next_steps: List[str]

@router.post("/interact", response_model=Dict[str, Any])
async def interact_with_lead(
    interaction: LeadInteractionRequest,
    background_tasks: BackgroundTasks,
    current_user: Dict = Depends(lambda: {"user_id": "user_trader_001", "role": "trader"})
):
    """Record trader interaction with a lead and handle contact reveals"""
    
    try:
        trader_id = current_user["user_id"]
        
        # Record the interaction
        interaction_id = str(uuid.uuid4())
        interaction_record = {
            "id": interaction_id,
            "lead_id": interaction.lead_id,
            "trader_id": trader_id,
            "action": interaction.action,
            "message": interaction.message,
            "quote_amount": interaction.quote_amount,
            "availability": interaction.availability,
            "timestamp": datetime.utcnow().isoformat()
        }
        
        lead_interactions_db[interaction_id] = interaction_record
        
        # Handle different interaction types
        if interaction.action == "interested":
            return await handle_interest_expression(interaction.lead_id, trader_id, background_tasks)
        
        elif interaction.action == "contacted":
            return await handle_contact_reveal(interaction.lead_id, trader_id, background_tasks)
        
        elif interaction.action == "quoted":
            return await handle_quote_submission(interaction, trader_id, background_tasks)
        
        elif interaction.action == "viewed":
            return {"message": "Lead view recorded", "credits_used": 0}
        
        else:
            return {"message": f"Interaction '{interaction.action}' recorded successfully"}
    
    except Exception as e:
        logger.error(f"Lead interaction failed: {str(e)}")
        raise HTTPException(status_code=500, detail="Failed to process interaction")

async def handle_interest_expression(lead_id: str, trader_id: str, background_tasks: BackgroundTasks):
    """Handle when a trader expresses interest in a lead"""
    
    # Mock lead data (in production, fetch from database)
    lead_data = {
        "lead_001": {
            "title": "Kitchen Renovation - Complete Refit",
            "customer_name": "Sarah Johnson",
            "customer_phone": "07912345678",
            "customer_email": "sarah.johnson@email.com",
            "budget": "£8,000 - £12,000",
            "urgency": "medium",
            "description": "Looking for a skilled tradesperson to completely renovate our kitchen."
        }
    }
    
    lead = lead_data.get(lead_id)
    if not lead:
        raise HTTPException(status_code=404, detail="Lead not found")
    
    # Schedule email notification to customer
    background_tasks.add_task(
        send_interest_notification_to_customer,
        lead_id,
        trader_id,
        lead["customer_email"]
    )
    
    return {
        "message": "Interest expressed successfully",
        "next_steps": [
            "Customer has been notified of your interest",
            "You will receive contact details if customer approves",
            "Expected response time: 2-6 hours"
        ],
        "credits_used": 1,
        "lead_status": "interest_expressed"
    }

async def handle_contact_reveal(lead_id: str, trader_id: str, background_tasks: BackgroundTasks):
    """Handle contact details reveal (premium feature)"""
    
    # Check if trader has already revealed this contact
    reveal_key = f"{trader_id}_{lead_id}"
    if reveal_key in contact_reveals_db:
        existing_reveal = contact_reveals_db[reveal_key]
        return ContactRevealResponse(**existing_reveal)
    
    # Mock lead data
    lead_data = {
        "lead_001": {
            "customer_name": "Sarah Johnson",
            "customer_phone": "07912345678",
            "customer_email": "sarah.johnson@email.com",
            "project_details": {
                "address": "15 Albert Square, Manchester M2 6LA",
                "timeline": "Next 2-3 weeks",
                "budget": "£8,000 - £12,000",
                "requirements": "Complete kitchen refit including plumbing and electrical work",
                "access": "Available weekdays 9am-5pm, weekends by arrangement"
            }
        }
    }
    
    lead = lead_data.get(lead_id)
    if not lead:
        raise HTTPException(status_code=404, detail="Lead not found")
    
    # Record the contact reveal
    reveal_data = {
        "success": True,
        "customer_name": lead["customer_name"],
        "customer_phone": lead["customer_phone"], 
        "customer_email": lead["customer_email"],
        "project_details": lead["project_details"],
        "next_steps": [
            "Contact the customer within 2 hours for best response",
            "Mention you found them through Mancunian Trades Post",
            "Be professional and prepared with relevant questions",
            "Follow up with a detailed quote within 24 hours"
        ]
    }
    
    contact_reveals_db[reveal_key] = reveal_data
    
    # Schedule follow-up emails
    background_tasks.add_task(send_contact_reveal_confirmation, trader_id, lead_id)
    background_tasks.add_task(send_lead_notification_to_customer, lead_id, trader_id)
    
    return ContactRevealResponse(**reveal_data)

async def handle_quote_submission(interaction: LeadInteractionRequest, trader_id: str, background_tasks: BackgroundTasks):
    """Handle quote submission"""
    
    if not interaction.quote_amount:
        raise HTTPException(status_code=400, detail="Quote amount is required")
    
    quote_id = str(uuid.uuid4())
    
    # Schedule quote notification
    background_tasks.add_task(
        send_quote_notification,
        quote_id,
        interaction.lead_id,
        trader_id,
        interaction.quote_amount
    )
    
    return {
        "message": "Quote submitted successfully",
        "quote_id": quote_id,
        "amount": interaction.quote_amount,
        "next_steps": [
            "Customer has been notified of your quote",
            "You will be contacted if your quote is accepted",
            "Keep your availability updated"
        ],
        "credits_used": 0
    }

# Background task functions for email notifications
async def send_interest_notification_to_customer(lead_id: str, trader_id: str, customer_email: str):
    """Send email to customer about trader interest"""
    logger.info(f"Sending interest notification to {customer_email} for lead {lead_id}")
    # In production, integrate with email service

async def send_contact_reveal_confirmation(trader_id: str, lead_id: str):
    """Send confirmation email to trader"""
    logger.info(f"Sending contact reveal confirmation to trader {trader_id}")

async def send_lead_notification_to_customer(lead_id: str, trader_id: str):
    """Notify customer that their details were accessed"""
    logger.info(f"Notifying customer that trader {trader_id} accessed lead {lead_id}")

async def send_quote_notification(quote_id: str, lead_id: str, trader_id: str, amount: float):
    """Send quote notification to customer"""
    logger.info(f"Sending quote notification: {quote_id} for £{amount}")

@router.get("/my-interactions", response_model=List[Dict[str, Any]])
async def get_my_interactions(
    current_user: Dict = Depends(lambda: {"user_id": "user_trader_001", "role": "trader"})
):
    """Get all interactions for the current trader"""
    
    trader_id = current_user["user_id"]
    
    # Filter interactions by trader
    trader_interactions = [
        interaction for interaction in lead_interactions_db.values()
        if interaction["trader_id"] == trader_id
    ]
    
    # Sort by timestamp, most recent first
    trader_interactions.sort(key=lambda x: x["timestamp"], reverse=True)
    
    return trader_interactions

@router.get("/contact-history", response_model=List[Dict[str, Any]]) 
async def get_contact_history(
    current_user: Dict = Depends(lambda: {"user_id": "user_trader_001", "role": "trader"})
):
    """Get contact reveal history for the current trader"""
    
    trader_id = current_user["user_id"]
    
    # Filter contact reveals by trader
    trader_reveals = []
    for key, reveal in contact_reveals_db.items():
        if key.startswith(f"{trader_id}_"):
            lead_id = key.split("_", 1)[1]
            trader_reveals.append({
                "lead_id": lead_id,
                "customer_name": reveal["customer_name"],
                "customer_phone": reveal["customer_phone"],
                "revealed_at": datetime.utcnow().isoformat(),
                "status": "active"
            })
    
    return trader_reveals

@router.post("/upload-photos")
async def upload_lead_photos(
    lead_id: str = Form(...),
    files: List[UploadFile] = File(...),
    current_user: Dict = Depends(lambda: {"user_id": "user_trader_001", "role": "trader"})
):
    """Upload photos related to a lead/quote"""
    
    try:
        # Create uploads directory
        upload_dir = "uploads/leads"
        os.makedirs(upload_dir, exist_ok=True)
        
        uploaded_files = []
        
        for file in files:
            # Validate file type
            if not file.content_type.startswith('image/'):
                raise HTTPException(status_code=400, detail=f"Invalid file type: {file.filename}")
            
            # Generate unique filename
            file_extension = file.filename.split('.')[-1] if '.' in file.filename else 'jpg'
            unique_filename = f"{lead_id}_{uuid.uuid4()}.{file_extension}"
            file_path = os.path.join(upload_dir, unique_filename)
            
            # Save file
            with open(file_path, "wb") as buffer:
                content = await file.read()
                buffer.write(content)
            
            uploaded_files.append({
                "filename": file.filename,
                "stored_as": unique_filename,
                "size": len(content),
                "url": f"/api/uploads/leads/{unique_filename}"
            })
        
        return {
            "message": "Photos uploaded successfully",
            "files": uploaded_files,
            "total_files": len(uploaded_files)
        }
    
    except Exception as e:
        logger.error(f"Photo upload failed: {str(e)}")
        raise HTTPException(status_code=500, detail="Failed to upload photos")

# Real-time lead matching endpoint
@router.get("/matches/realtime")
async def get_realtime_matches(
    current_user: Dict = Depends(lambda: {"user_id": "user_trader_001", "role": "trader"})
):
    """Get real-time lead matches for the trader"""
    
    # Simulate real-time matching algorithm
    current_time = datetime.utcnow()
    
    realtime_matches = [
        {
            "id": "live_001",
            "title": "Urgent Boiler Repair - No Heating",
            "location": "Didsbury, Manchester",
            "budget": "£300-500",
            "urgency": "emergency", 
            "match_score": 94,
            "posted_minutes_ago": 12,
            "customer_response_rate": "Fast (usually replies within 1 hour)",
            "competition_level": "Low (2 other traders interested)",
            "estimated_job_value": 450,
            "travel_time": "8 minutes"
        },
        {
            "id": "live_002", 
            "title": "Bathroom Suite Installation",
            "location": "Chorlton, Manchester",
            "budget": "£1,800-2,500",
            "urgency": "medium",
            "match_score": 87,
            "posted_minutes_ago": 34,
            "customer_response_rate": "Good (usually replies within 3 hours)",
            "competition_level": "Medium (5 other traders interested)",
            "estimated_job_value": 2150,
            "travel_time": "15 minutes"
        }
    ]
    
    return {
        "matches": realtime_matches,
        "last_updated": current_time.isoformat(),
        "refresh_interval": 30,  # seconds
        "total_new_matches": len(realtime_matches)
    }