"""
Real-time Chat System for Customer-Trader Communication
"""
from fastapi import APIRouter, WebSocket, WebSocketDisconnect, Depends, HTTPException
from pydantic import BaseModel
from typing import List, Dict, Any, Optional
from datetime import datetime
import json
import uuid
import logging

logger = logging.getLogger(__name__)

router = APIRouter(prefix="/api/chat", tags=["Real-time Chat"])

# In-memory storage for chat messages and connections
chat_rooms_db = {}
active_connections: Dict[str, List[WebSocket]] = {}
user_connections: Dict[str, WebSocket] = {}

class ChatMessage(BaseModel):
    id: str
    room_id: str
    sender_id: str
    sender_name: str
    sender_type: str  # 'trader' or 'customer'
    message: str
    timestamp: datetime
    message_type: str = "text"  # text, image, file, system
    attachments: Optional[List[Dict[str, str]]] = None
    read_by: List[str] = []

class ChatRoom(BaseModel):
    id: str
    lead_id: str
    trader_id: str
    customer_id: str
    status: str  # 'active', 'closed', 'archived'
    created_at: datetime
    last_activity: datetime
    unread_count_trader: int = 0
    unread_count_customer: int = 0

class ConnectionManager:
    def __init__(self):
        self.active_connections: Dict[str, WebSocket] = {}
        self.room_connections: Dict[str, List[str]] = {}

    async def connect(self, websocket: WebSocket, user_id: str, room_id: str):
        await websocket.accept()
        self.active_connections[user_id] = websocket
        
        if room_id not in self.room_connections:
            self.room_connections[room_id] = []
        if user_id not in self.room_connections[room_id]:
            self.room_connections[room_id].append(user_id)
        
        logger.info(f"User {user_id} connected to room {room_id}")

    def disconnect(self, user_id: str, room_id: str):
        if user_id in self.active_connections:
            del self.active_connections[user_id]
        
        if room_id in self.room_connections and user_id in self.room_connections[room_id]:
            self.room_connections[room_id].remove(user_id)
            
        logger.info(f"User {user_id} disconnected from room {room_id}")

    async def send_personal_message(self, message: str, user_id: str):
        if user_id in self.active_connections:
            websocket = self.active_connections[user_id]
            await websocket.send_text(message)

    async def broadcast_to_room(self, message: dict, room_id: str, exclude_user: str = None):
        if room_id in self.room_connections:
            message_json = json.dumps(message)
            for user_id in self.room_connections[room_id]:
                if user_id != exclude_user and user_id in self.active_connections:
                    websocket = self.active_connections[user_id]
                    try:
                        await websocket.send_text(message_json)
                    except Exception as e:
                        logger.error(f"Failed to send message to {user_id}: {e}")

manager = ConnectionManager()

@router.websocket("/ws/{room_id}/{user_id}")
async def websocket_endpoint(websocket: WebSocket, room_id: str, user_id: str):
    """WebSocket endpoint for real-time chat"""
    
    await manager.connect(websocket, user_id, room_id)
    
    # Send recent messages when user connects
    await send_recent_messages(websocket, room_id)
    
    try:
        while True:
            data = await websocket.receive_text()
            message_data = json.loads(data)
            
            # Create and store message
            message_id = str(uuid.uuid4())
            
            # Get user details (mock for now)
            user_name = "Mike Thompson" if "trader" in user_id else "Sarah Johnson"
            user_type = "trader" if "trader" in user_id else "customer"
            
            chat_message = ChatMessage(
                id=message_id,
                room_id=room_id,
                sender_id=user_id,
                sender_name=user_name,
                sender_type=user_type,
                message=message_data["message"],
                timestamp=datetime.utcnow(),
                message_type=message_data.get("type", "text"),
                attachments=message_data.get("attachments")
            )
            
            # Store message
            if room_id not in chat_rooms_db:
                chat_rooms_db[room_id] = {"messages": [], "room_info": None}
            
            chat_rooms_db[room_id]["messages"].append(chat_message.dict())
            
            # Update room last activity
            if chat_rooms_db[room_id]["room_info"]:
                chat_rooms_db[room_id]["room_info"]["last_activity"] = datetime.utcnow()
            
            # Broadcast to room
            await manager.broadcast_to_room(
                {
                    "type": "new_message",
                    "message": chat_message.dict()
                },
                room_id,
                exclude_user=user_id
            )
            
            # Send delivery confirmation to sender
            await manager.send_personal_message(
                json.dumps({
                    "type": "message_sent",
                    "message_id": message_id,
                    "timestamp": chat_message.timestamp.isoformat()
                }),
                user_id
            )
            
    except WebSocketDisconnect:
        manager.disconnect(user_id, room_id)
    except Exception as e:
        logger.error(f"WebSocket error: {e}")
        manager.disconnect(user_id, room_id)

async def send_recent_messages(websocket: WebSocket, room_id: str, limit: int = 50):
    """Send recent messages to newly connected user"""
    
    if room_id in chat_rooms_db:
        messages = chat_rooms_db[room_id]["messages"][-limit:]
        
        for message in messages:
            await websocket.send_text(json.dumps({
                "type": "message_history",
                "message": message
            }))

@router.post("/rooms", response_model=Dict[str, Any])
async def create_chat_room(
    lead_id: str,
    trader_id: str,
    customer_id: str,
    current_user: Dict = Depends(lambda: {"user_id": "user_trader_001", "role": "trader"})
):
    """Create a new chat room for a lead"""
    
    room_id = f"room_{lead_id}_{trader_id}"
    
    # Check if room already exists
    if room_id in chat_rooms_db:
        return {"room_id": room_id, "message": "Room already exists"}
    
    # Create new room
    chat_room = ChatRoom(
        id=room_id,
        lead_id=lead_id,
        trader_id=trader_id,
        customer_id=customer_id,
        status="active",
        created_at=datetime.utcnow(),
        last_activity=datetime.utcnow()
    )
    
    chat_rooms_db[room_id] = {
        "room_info": chat_room.dict(),
        "messages": []
    }
    
    # Send welcome message
    welcome_message = ChatMessage(
        id=str(uuid.uuid4()),
        room_id=room_id,
        sender_id="system",
        sender_name="Mancunian Trades Post",
        sender_type="system",
        message="Chat room created. You can now communicate directly about the project.",
        timestamp=datetime.utcnow(),
        message_type="system"
    )
    
    chat_rooms_db[room_id]["messages"].append(welcome_message.dict())
    
    return {
        "room_id": room_id,
        "message": "Chat room created successfully",
        "websocket_url": f"/api/chat/ws/{room_id}"
    }

@router.get("/rooms", response_model=List[Dict[str, Any]])
async def get_user_chat_rooms(
    current_user: Dict = Depends(lambda: {"user_id": "user_trader_001", "role": "trader"})
):
    """Get all chat rooms for the current user"""
    
    user_id = current_user["user_id"]
    user_type = current_user["role"]
    
    user_rooms = []
    
    for room_id, room_data in chat_rooms_db.items():
        room_info = room_data["room_info"]
        
        # Check if user is part of this room
        if (user_type == "trader" and room_info["trader_id"] == user_id) or \
           (user_type == "customer" and room_info["customer_id"] == user_id):
            
            messages = room_data["messages"]
            last_message = messages[-1] if messages else None
            
            # Count unread messages
            unread_count = 0
            for msg in messages:
                if msg["sender_id"] != user_id and user_id not in msg["read_by"]:
                    unread_count += 1
            
            user_rooms.append({
                "room_id": room_id,
                "lead_id": room_info["lead_id"],
                "other_party_name": "Sarah Johnson" if user_type == "trader" else "Mike Thompson",
                "other_party_type": "customer" if user_type == "trader" else "trader",
                "last_message": last_message,
                "unread_count": unread_count,
                "last_activity": room_info["last_activity"],
                "status": room_info["status"]
            })
    
    # Sort by last activity
    user_rooms.sort(key=lambda x: x["last_activity"], reverse=True)
    
    return user_rooms

@router.get("/rooms/{room_id}/messages", response_model=List[Dict[str, Any]])
async def get_chat_messages(
    room_id: str,
    limit: int = 50,
    offset: int = 0,
    current_user: Dict = Depends(lambda: {"user_id": "user_trader_001", "role": "trader"})
):
    """Get messages for a specific chat room"""
    
    if room_id not in chat_rooms_db:
        raise HTTPException(status_code=404, detail="Chat room not found")
    
    messages = chat_rooms_db[room_id]["messages"]
    
    # Apply pagination
    start = max(0, len(messages) - limit - offset)
    end = len(messages) - offset if offset > 0 else len(messages)
    
    paginated_messages = messages[start:end]
    
    return paginated_messages

@router.post("/rooms/{room_id}/mark-read")
async def mark_messages_as_read(
    room_id: str,
    current_user: Dict = Depends(lambda: {"user_id": "user_trader_001", "role": "trader"})
):
    """Mark all messages in a room as read by the current user"""
    
    if room_id not in chat_rooms_db:
        raise HTTPException(status_code=404, detail="Chat room not found")
    
    user_id = current_user["user_id"]
    messages = chat_rooms_db[room_id]["messages"]
    
    # Mark messages as read
    for message in messages:
        if user_id not in message["read_by"]:
            message["read_by"].append(user_id)
    
    return {"message": "Messages marked as read"}

@router.post("/rooms/{room_id}/typing")
async def send_typing_indicator(
    room_id: str,
    is_typing: bool,
    current_user: Dict = Depends(lambda: {"user_id": "user_trader_001", "role": "trader"})
):
    """Send typing indicator to other users in the room"""
    
    user_id = current_user["user_id"]
    user_name = "Mike Thompson" if "trader" in user_id else "Sarah Johnson"
    
    await manager.broadcast_to_room(
        {
            "type": "typing_indicator",
            "user_id": user_id,
            "user_name": user_name,
            "is_typing": is_typing
        },
        room_id,
        exclude_user=user_id
    )
    
    return {"message": "Typing indicator sent"}

# Smart chat features
@router.get("/suggestions/{room_id}")
async def get_message_suggestions(
    room_id: str,
    context: str = "general",
    current_user: Dict = Depends(lambda: {"user_id": "user_trader_001", "role": "trader"})
):
    """Get AI-powered message suggestions based on context"""
    
    user_type = current_user["role"]
    
    suggestions = {
        "trader": {
            "general": [
                "Thanks for choosing me for this project. When would be a good time to discuss the details?",
                "I'm available to visit the property this week. What days work best for you?",
                "I have all the necessary certifications and insurance. Would you like to see them?",
                "Based on your requirements, I can provide a detailed quote within 24 hours."
            ],
            "quote_follow_up": [
                "I've prepared a detailed quote for your project. Would you like me to explain the breakdown?",
                "The quote includes all materials and labor. Are there any questions about the scope?",
                "I can adjust the timeline if needed. What's your preferred start date?"
            ],
            "scheduling": [
                "I can start work next Monday if that suits you.",
                "The project should take approximately X days to complete.",
                "I'll need access to utilities. Is that possible during work hours?"
            ]
        },
        "customer": {
            "general": [
                "Thank you for your interest. When can we schedule a site visit?",
                "Can you provide references from recent similar projects?",
                "What's included in your quote? Are materials extra?",
                "How long have you been doing this type of work?"
            ],
            "quote_request": [
                "Could you break down the costs for labor and materials?",
                "When would you be available to start if we proceed?",
                "Do you offer any warranty on your work?"
            ]
        }
    }
    
    user_suggestions = suggestions.get(user_type, {}).get(context, [])
    
    return {
        "suggestions": user_suggestions,
        "context": context,
        "user_type": user_type
    }