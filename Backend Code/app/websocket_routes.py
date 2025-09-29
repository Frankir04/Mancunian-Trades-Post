"""
WebSocket Routes for Real-time Notifications
Handles WebSocket connections and job broadcasting
"""

from fastapi import APIRouter, WebSocket, WebSocketDisconnect, Depends, HTTPException, status
from fastapi.security import HTTPBearer
from typing import Optional
import json
import logging
from datetime import datetime

from .websocket_manager import connection_manager
from .security import get_current_user_websocket, SecurityManager

logger = logging.getLogger(__name__)
security_scheme = HTTPBearer()
security_manager = SecurityManager()

router = APIRouter()

@router.websocket("/ws/notifications/{trader_id}")
async def websocket_endpoint(websocket: WebSocket, trader_id: str, token: Optional[str] = None):
    """
    WebSocket endpoint for real-time job notifications
    URL: ws://localhost:8000/ws/notifications/{trader_id}?token=jwt_token
    """
    
    # Extract token from query parameters
    query_params = dict(websocket.query_params)
    auth_token = query_params.get("token") or token
    
    if not auth_token:
        await websocket.close(code=status.WS_1008_POLICY_VIOLATION, reason="Authentication required")
        return
    
    try:
        # Validate the JWT token
        user_data = security_manager.verify_token(auth_token)
        if not user_data:
            await websocket.close(code=status.WS_1008_POLICY_VIOLATION, reason="Invalid token")
            return
        
        # Verify trader ID matches the token
        if user_data.get("id") != trader_id and user_data.get("email") != trader_id:
            await websocket.close(code=status.WS_1008_POLICY_VIOLATION, reason="Trader ID mismatch")
            return
        
        # Check if user is a trader
        if user_data.get("role") != "trader":
            await websocket.close(code=status.WS_1008_POLICY_VIOLATION, reason="Traders only")
            return
        
        # Connect the trader
        await connection_manager.connect(websocket, trader_id, user_data)
        
        try:
            # Keep connection alive and handle incoming messages
            while True:
                data = await websocket.receive_text()
                try:
                    message = json.loads(data)
                    await handle_websocket_message(trader_id, message)
                except json.JSONDecodeError:
                    logger.warning(f"Invalid JSON from trader {trader_id}: {data}")
                
        except WebSocketDisconnect:
            logger.info(f"Trader {trader_id} disconnected normally")
        
    except Exception as e:
        logger.error(f"WebSocket error for trader {trader_id}: {str(e)}")
    
    finally:
        # Clean up connection
        connection_manager.disconnect(trader_id)

async def handle_websocket_message(trader_id: str, message: dict):
    """Handle incoming WebSocket messages from traders"""
    
    message_type = message.get("type")
    
    if message_type == "ping":
        # Respond to ping
        await connection_manager.send_personal_message({
            "type": "pong",
            "timestamp": datetime.utcnow().isoformat()
        }, trader_id)
        
    elif message_type == "set_preferences":
        # Update trader notification preferences
        preferences = message.get("preferences", {})
        connection_manager.trader_preferences[trader_id] = preferences
        
        await connection_manager.send_personal_message({
            "type": "preferences_updated",
            "preferences": preferences,
            "timestamp": datetime.utcnow().isoformat()
        }, trader_id)
        
        logger.info(f"Updated preferences for trader {trader_id}: {preferences}")
        
    elif message_type == "get_stats":
        # Send connection statistics
        stats = connection_manager.get_connection_stats()
        await connection_manager.send_personal_message({
            "type": "connection_stats",
            "stats": stats,
            "timestamp": datetime.utcnow().isoformat()
        }, trader_id)
        
    else:
        logger.warning(f"Unknown message type from trader {trader_id}: {message_type}")

@router.get("/api/websocket/stats")
async def get_websocket_stats(current_user: dict = Depends(get_current_user_websocket)):
    """Get WebSocket connection statistics (admin only)"""
    
    if current_user.get("role") not in ["admin", "trader"]:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Insufficient permissions"
        )
    
    stats = connection_manager.get_connection_stats()
    return {
        "status": "success",
        "data": stats,
        "timestamp": datetime.utcnow().isoformat()
    }

@router.post("/api/websocket/broadcast")
async def broadcast_message(
    message_data: dict,
    current_user: dict = Depends(get_current_user_websocket)
):
    """Broadcast a message to all connected traders (admin only)"""
    
    if current_user.get("role") != "admin":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Admin access required"
        )
    
    broadcast_message = {
        "type": "admin_broadcast",
        "message": message_data.get("message", ""),
        "title": message_data.get("title", "System Notification"),
        "timestamp": datetime.utcnow().isoformat(),
        "from": "system"
    }
    
    await connection_manager.broadcast_to_all(broadcast_message)
    
    return {
        "status": "success",
        "message": "Broadcast sent to all connected traders",
        "recipient_count": len(connection_manager.active_connections),
        "timestamp": datetime.utcnow().isoformat()
    }

@router.post("/api/websocket/test-notification")
async def send_test_notification(
    current_user: dict = Depends(get_current_user_websocket)
):
    """Send a test job notification (for development/testing)"""
    
    # Create a mock job notification
    test_job = {
        "id": "test_job_123",
        "title": "Emergency Plumbing Repair",
        "description": "Burst pipe in kitchen needs immediate attention",
        "area": "Salford",
        "category": "Plumbing",
        "budget": 200,
        "urgency": "high"
    }
    
    await connection_manager.broadcast_job_notification(test_job)
    
    return {
        "status": "success",
        "message": "Test notification sent",
        "job_data": test_job,
        "recipient_count": len(connection_manager.active_connections),
        "timestamp": datetime.utcnow().isoformat()
    }