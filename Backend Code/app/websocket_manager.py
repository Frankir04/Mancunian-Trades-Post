"""
WebSocket Connection Manager for Real-time Notifications
Handles trader connections and broadcasts job notifications
"""

import json
import logging
from typing import Dict, List, Set, Optional
from fastapi import WebSocket, WebSocketDisconnect
from datetime import datetime
import asyncio

logger = logging.getLogger(__name__)

class ConnectionManager:
    """Manages WebSocket connections and handles real-time notifications"""
    
    def __init__(self):
        # Store active connections by trader ID
        self.active_connections: Dict[str, WebSocket] = {}
        # Store trader preferences and filters
        self.trader_preferences: Dict[str, dict] = {}
        # Connection metadata
        self.connection_metadata: Dict[str, dict] = {}
        
    async def connect(self, websocket: WebSocket, trader_id: str, user_data: dict = None):
        """Accept a new WebSocket connection for a trader"""
        try:
            await websocket.accept()
            
            # Store connection
            self.active_connections[trader_id] = websocket
            
            # Store trader metadata
            self.connection_metadata[trader_id] = {
                "connected_at": datetime.utcnow(),
                "user_data": user_data or {},
                "last_activity": datetime.utcnow()
            }
            
            logger.info(f"Trader {trader_id} connected to WebSocket. Total connections: {len(self.active_connections)}")
            
            # Send welcome message
            await self.send_personal_message({
                "type": "connection_established",
                "message": "Connected to live job notifications",
                "timestamp": datetime.utcnow().isoformat(),
                "trader_id": trader_id
            }, trader_id)
            
        except Exception as e:
            logger.error(f"Error connecting trader {trader_id}: {str(e)}")
            raise
    
    def disconnect(self, trader_id: str):
        """Remove a trader's WebSocket connection"""
        if trader_id in self.active_connections:
            del self.active_connections[trader_id]
            
        if trader_id in self.trader_preferences:
            del self.trader_preferences[trader_id]
            
        if trader_id in self.connection_metadata:
            del self.connection_metadata[trader_id]
            
        logger.info(f"Trader {trader_id} disconnected. Remaining connections: {len(self.active_connections)}")
    
    async def send_personal_message(self, message: dict, trader_id: str):
        """Send a message to a specific trader"""
        if trader_id in self.active_connections:
            try:
                websocket = self.active_connections[trader_id]
                await websocket.send_text(json.dumps(message))
                
                # Update last activity
                if trader_id in self.connection_metadata:
                    self.connection_metadata[trader_id]["last_activity"] = datetime.utcnow()
                    
            except Exception as e:
                logger.error(f"Error sending message to trader {trader_id}: {str(e)}")
                # Clean up broken connection
                self.disconnect(trader_id)
    
    async def broadcast_to_all(self, message: dict):
        """Broadcast a message to all connected traders"""
        if not self.active_connections:
            logger.info("No active connections to broadcast to")
            return
            
        logger.info(f"Broadcasting message to {len(self.active_connections)} traders")
        
        # Create list of tasks for concurrent sending
        tasks = []
        for trader_id in list(self.active_connections.keys()):
            tasks.append(self.send_personal_message(message, trader_id))
        
        # Execute all sends concurrently
        if tasks:
            await asyncio.gather(*tasks, return_exceptions=True)
    
    async def broadcast_job_notification(self, job_data: dict, target_area: str = None):
        """Broadcast a new job notification to relevant traders"""
        notification = {
            "type": "new_job",
            "job_id": job_data.get("id"),
            "title": job_data.get("title", "New Job Available"),
            "description": job_data.get("description", ""),
            "area": job_data.get("area", "Manchester"),
            "category": job_data.get("category", "General"),
            "budget": job_data.get("budget"),
            "urgency": job_data.get("urgency", "normal"),
            "timestamp": datetime.utcnow().isoformat(),
            "message": f"New job in {job_data.get('area', 'Manchester')}: {job_data.get('title', 'Untitled Job')}"
        }
        
        logger.info(f"Broadcasting job notification: {notification['title']} in {notification['area']}")
        
        # Filter traders based on area preference (if specified)
        if target_area:
            # For now, broadcast to all - can add area filtering later
            targeted_traders = list(self.active_connections.keys())
        else:
            targeted_traders = list(self.active_connections.keys())
        
        # Send to targeted traders
        tasks = []
        for trader_id in targeted_traders:
            tasks.append(self.send_personal_message(notification, trader_id))
        
        if tasks:
            await asyncio.gather(*tasks, return_exceptions=True)
        
        logger.info(f"Job notification sent to {len(targeted_traders)} traders")
    
    def get_connection_stats(self) -> dict:
        """Get statistics about current connections"""
        return {
            "total_connections": len(self.active_connections),
            "connected_traders": list(self.active_connections.keys()),
            "connection_metadata": {
                trader_id: {
                    "connected_at": meta["connected_at"].isoformat(),
                    "last_activity": meta["last_activity"].isoformat(),
                    "user_name": meta.get("user_data", {}).get("name", "Unknown")
                }
                for trader_id, meta in self.connection_metadata.items()
            }
        }
    
    async def ping_all_connections(self):
        """Send ping to all connections to check if they're still alive"""
        ping_message = {
            "type": "ping",
            "timestamp": datetime.utcnow().isoformat()
        }
        
        dead_connections = []
        
        for trader_id, websocket in self.active_connections.items():
            try:
                await websocket.send_text(json.dumps(ping_message))
            except Exception as e:
                logger.warning(f"Connection {trader_id} appears dead: {str(e)}")
                dead_connections.append(trader_id)
        
        # Clean up dead connections
        for trader_id in dead_connections:
            self.disconnect(trader_id)
        
        return len(dead_connections)

# Global connection manager instance
connection_manager = ConnectionManager()