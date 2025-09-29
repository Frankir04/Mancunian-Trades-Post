"""
Quote Management API Router
"""
from fastapi import APIRouter, HTTPException, Depends, Query, Path, status
from fastapi.responses import JSONResponse
from typing import List, Optional
from datetime import datetime
import logging

from .quotes import (
    QuoteModel, 
    QuoteTemplateModel, 
    CreateQuoteRequest, 
    UpdateQuoteRequest,
    QuoteStatus,
    quote_db
)

# Configure logging
logger = logging.getLogger(__name__)

# Create router
router = APIRouter(prefix="/api/quotes", tags=["Quotes"])

# Mock authentication dependency (replace with real auth)
async def get_current_trader() -> dict:
    """Mock trader authentication - replace with real implementation"""
    return {
        "id": "trader_123",
        "name": "John Smith Plumbing",
        "email": "john@smithplumbing.com"
    }

@router.post("/", response_model=QuoteModel, status_code=status.HTTP_201_CREATED)
async def create_quote(
    quote_data: CreateQuoteRequest,
    trader: dict = Depends(get_current_trader)
):
    """
    Create a new quote
    
    - **customer_name**: Name of the customer
    - **customer_email**: Customer's email address
    - **project_title**: Title of the project
    - **items**: List of quote items with descriptions, quantities, and prices
    - **labor_hours**: Number of labor hours
    - **labor_rate**: Hourly rate for labor
    """
    try:
        quote = await quote_db.create_quote(quote_data, trader["id"])
        logger.info(f"Quote created: {quote.id} for trader {trader['id']}")
        return quote
    except Exception as e:
        logger.error(f"Error creating quote: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to create quote: {str(e)}"
        )

@router.get("/", response_model=List[QuoteModel])
async def get_quotes(
    status_filter: Optional[QuoteStatus] = Query(None, description="Filter quotes by status"),
    trader: dict = Depends(get_current_trader)
):
    """
    Get all quotes for the current trader
    
    - **status_filter**: Optional status filter (draft, sent, viewed, accepted, declined, expired)
    """
    try:
        quotes = await quote_db.get_quotes_for_trader(trader["id"], status_filter)
        logger.info(f"Retrieved {len(quotes)} quotes for trader {trader['id']}")
        return quotes
    except Exception as e:
        logger.error(f"Error retrieving quotes: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to retrieve quotes: {str(e)}"
        )

@router.get("/{quote_id}", response_model=QuoteModel)
async def get_quote(
    quote_id: str = Path(..., description="Unique identifier for the quote"),
    trader: dict = Depends(get_current_trader)
):
    """
    Get a specific quote by ID
    """
    try:
        quote = await quote_db.get_quote(quote_id, trader["id"])
        if not quote:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Quote not found"
            )
        return quote
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error retrieving quote {quote_id}: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to retrieve quote: {str(e)}"
        )

@router.put("/{quote_id}", response_model=QuoteModel)
async def update_quote(
    quote_id: str,
    update_data: UpdateQuoteRequest,
    trader: dict = Depends(get_current_trader)
):
    """
    Update an existing quote (only allowed for draft quotes)
    """
    try:
        quote = await quote_db.update_quote(quote_id, trader["id"], update_data)
        if not quote:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Quote not found"
            )
        logger.info(f"Quote updated: {quote_id} for trader {trader['id']}")
        return quote
    except ValueError as e:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(e)
        )
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error updating quote {quote_id}: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to update quote: {str(e)}"
        )

@router.post("/{quote_id}/send", response_model=QuoteModel)
async def send_quote(
    quote_id: str,
    trader: dict = Depends(get_current_trader)
):
    """
    Send a quote to the customer
    
    This changes the quote status from 'draft' to 'sent' and records the timestamp.
    Once sent, the quote can no longer be edited.
    """
    try:
        quote = await quote_db.send_quote(quote_id, trader["id"])
        if not quote:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Quote not found"
            )
        
        # In a real implementation, you would:
        # 1. Send email to customer
        # 2. Generate PDF
        # 3. Update tracking systems
        # 4. Log the event
        
        logger.info(f"Quote sent: {quote_id} to {quote.customer_email}")
        return quote
    except ValueError as e:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(e)
        )
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error sending quote {quote_id}: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to send quote: {str(e)}"
        )

@router.delete("/{quote_id}")
async def delete_quote(
    quote_id: str,
    trader: dict = Depends(get_current_trader)
):
    """
    Delete a quote (only allowed for draft quotes)
    """
    try:
        success = await quote_db.delete_quote(quote_id, trader["id"])
        if not success:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Quote not found"
            )
        
        logger.info(f"Quote deleted: {quote_id} for trader {trader['id']}")
        return {"message": "Quote deleted successfully"}
    except ValueError as e:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(e)
        )
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error deleting quote {quote_id}: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to delete quote: {str(e)}"
        )

@router.get("/{quote_id}/history")
async def get_quote_history(
    quote_id: str,
    trader: dict = Depends(get_current_trader)
):
    """
    Get the history of changes for a quote
    """
    try:
        history = await quote_db.get_quote_history(quote_id, trader["id"])
        return {"quote_id": quote_id, "history": history}
    except Exception as e:
        logger.error(f"Error retrieving quote history {quote_id}: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to retrieve quote history: {str(e)}"
        )

@router.get("/{quote_id}/duplicate", response_model=QuoteModel)
async def duplicate_quote(
    quote_id: str,
    trader: dict = Depends(get_current_trader)
):
    """
    Create a duplicate of an existing quote
    """
    try:
        original_quote = await quote_db.get_quote(quote_id, trader["id"])
        if not original_quote:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Original quote not found"
            )
        
        # Create new quote data based on original
        duplicate_data = CreateQuoteRequest(
            customer_name=f"Copy of {original_quote.customer_name}",
            customer_email=original_quote.customer_email,
            customer_phone=original_quote.customer_phone,
            customer_address=original_quote.customer_address,
            project_title=f"Copy of {original_quote.project_title}",
            project_description=original_quote.project_description,
            items=original_quote.items,
            labor_hours=original_quote.labor_hours,
            labor_rate=original_quote.labor_rate,
            materials_cost=original_quote.materials_cost,
            vat_rate=original_quote.vat_rate,
            notes=original_quote.notes,
            terms_conditions=original_quote.terms_conditions
        )
        
        duplicate_quote = await quote_db.create_quote(duplicate_data, trader["id"])
        logger.info(f"Quote duplicated: {quote_id} -> {duplicate_quote.id}")
        return duplicate_quote
    
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error duplicating quote {quote_id}: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to duplicate quote: {str(e)}"
        )

# Quote Templates endpoints
@router.get("/templates/", response_model=List[QuoteTemplateModel], tags=["Templates"])
async def get_quote_templates(
    trader: dict = Depends(get_current_trader)
):
    """
    Get all available quote templates
    """
    try:
        templates = await quote_db.get_templates(trader["id"])
        return templates
    except Exception as e:
        logger.error(f"Error retrieving templates: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to retrieve templates: {str(e)}"
        )

@router.post("/templates/{template_id}/apply", response_model=QuoteModel, tags=["Templates"])
async def apply_template(
    template_id: str,
    customer_data: dict,
    trader: dict = Depends(get_current_trader)
):
    """
    Create a new quote from a template
    
    - **template_id**: ID of the template to use
    - **customer_data**: Customer information (name, email, etc.)
    """
    try:
        templates = await quote_db.get_templates(trader["id"])
        template = next((t for t in templates if t.id == template_id), None)
        
        if not template:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Template not found"
            )
        
        # Create quote data from template
        quote_data = CreateQuoteRequest(
            customer_name=customer_data.get("customer_name", ""),
            customer_email=customer_data.get("customer_email", ""),
            customer_phone=customer_data.get("customer_phone"),
            customer_address=customer_data.get("customer_address"),
            project_title=template.name,
            project_description=template.description,
            items=template.items,
            labor_rate=template.labor_rate,
            labor_hours=customer_data.get("labor_hours", 0),
            materials_cost=customer_data.get("materials_cost", 0)
        )
        
        quote = await quote_db.create_quote(quote_data, trader["id"])
        logger.info(f"Quote created from template {template_id}: {quote.id}")
        return quote
    
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error applying template {template_id}: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to apply template: {str(e)}"
        )

# Analytics endpoints
@router.get("/analytics/overview", tags=["Analytics"])
async def get_quote_analytics(
    trader: dict = Depends(get_current_trader)
):
    """
    Get quote analytics and statistics for the trader
    """
    try:
        analytics = await quote_db.get_quote_analytics(trader["id"])
        return analytics
    except Exception as e:
        logger.error(f"Error retrieving quote analytics: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to retrieve analytics: {str(e)}"
        )

@router.post("/bulk-actions", tags=["Bulk Operations"])
async def bulk_quote_actions(
    action: str,
    quote_ids: List[str],
    trader: dict = Depends(get_current_trader)
):
    """
    Perform bulk actions on multiple quotes
    
    Supported actions:
    - delete: Delete multiple quotes (draft only)
    - send: Send multiple quotes
    """
    try:
        results = []
        
        for quote_id in quote_ids:
            try:
                if action == "delete":
                    success = await quote_db.delete_quote(quote_id, trader["id"])
                    results.append({"quote_id": quote_id, "success": success})
                elif action == "send":
                    quote = await quote_db.send_quote(quote_id, trader["id"])
                    results.append({"quote_id": quote_id, "success": bool(quote)})
                else:
                    results.append({
                        "quote_id": quote_id, 
                        "success": False, 
                        "error": "Unsupported action"
                    })
            except Exception as e:
                results.append({
                    "quote_id": quote_id, 
                    "success": False, 
                    "error": str(e)
                })
        
        return {"action": action, "results": results}
    
    except Exception as e:
        logger.error(f"Error performing bulk action {action}: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to perform bulk action: {str(e)}"
        )

# Customer-facing endpoints (for quote viewing and response)
@router.get("/public/{quote_id}", tags=["Customer"])
async def get_public_quote(quote_id: str):
    """
    Get a quote for customer viewing (no authentication required)
    
    This endpoint allows customers to view quotes sent to them.
    Includes tracking of when the quote was viewed.
    """
    try:
        # Find quote across all traders (in production, use proper lookup)
        quote = None
        for stored_quote in quote_db.quotes.values():
            if stored_quote.id == quote_id:
                quote = stored_quote
                break
        
        if not quote:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Quote not found"
            )
        
        # Check if quote is accessible (sent status or later)
        if quote.status == QuoteStatus.DRAFT:
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Quote not available for viewing"
            )
        
        # Update viewed timestamp if first time
        if quote.status == QuoteStatus.SENT:
            quote.status = QuoteStatus.VIEWED
            quote.viewed_at = datetime.utcnow()
            
            # Add to history
            quote_db.quote_history[quote.id].append({
                "action": "viewed",
                "timestamp": datetime.utcnow().isoformat(),
                "details": "Quote viewed by customer"
            })
        
        # Return quote with minimal trader information
        return {
            "id": quote.id,
            "quote_number": quote.quote_number,
            "project_title": quote.project_title,
            "project_description": quote.project_description,
            "items": quote.items,
            "labor_hours": quote.labor_hours,
            "labor_rate": quote.labor_rate,
            "materials_cost": quote.materials_cost,
            "vat_rate": quote.vat_rate,
            "items_subtotal": quote.items_subtotal,
            "labor_total": quote.labor_total,
            "subtotal": quote.subtotal,
            "vat_amount": quote.vat_amount,
            "total_amount": quote.total_amount,
            "valid_until": quote.valid_until,
            "notes": quote.notes,
            "terms_conditions": quote.terms_conditions,
            "status": quote.status,
            "created_at": quote.created_at
        }
    
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error retrieving public quote {quote_id}: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to retrieve quote"
        )

@router.post("/public/{quote_id}/respond", tags=["Customer"])
async def respond_to_quote(quote_id: str, response_data: dict):
    """
    Customer response to a quote (accept/decline)
    """
    try:
        # Find quote
        quote = None
        for stored_quote in quote_db.quotes.values():
            if stored_quote.id == quote_id:
                quote = stored_quote
                break
        
        if not quote:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Quote not found"
            )
        
        action = response_data.get("action")
        message = response_data.get("message", "")
        
        if action not in ["accept", "decline"]:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Action must be 'accept' or 'decline'"
            )
        
        # Update quote status
        quote.status = QuoteStatus.ACCEPTED if action == "accept" else QuoteStatus.DECLINED
        quote.response_at = datetime.utcnow()
        
        # Add to history
        quote_db.quote_history[quote.id].append({
            "action": action,
            "timestamp": datetime.utcnow().isoformat(),
            "details": f"Customer {action}ed quote" + (f": {message}" if message else "")
        })
        
        # In a real implementation, notify the trader
        logger.info(f"Quote {action}ed: {quote_id} by customer")
        
        return {
            "message": f"Quote {action}ed successfully",
            "quote_id": quote_id,
            "status": quote.status
        }
    
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error responding to quote {quote_id}: {str(e)}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to respond to quote"
        )