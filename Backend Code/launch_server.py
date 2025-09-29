#!/usr/bin/env python3
"""
Mancunian Trades Backend Server Launcher
Starts the FastAPI server with proper error handling
"""

import sys
import os
import uvicorn
from pathlib import Path

# Add the backend directory to path
backend_dir = Path(__file__).parent
sys.path.insert(0, str(backend_dir))

try:
    from app.main import app
    print("✅ App imported successfully")
    print("🚀 Starting Mancunian Trades Backend Server...")
    print("📡 Server will be available at: http://127.0.0.1:8000")
    print("📖 API docs available at: http://127.0.0.1:8000/docs")
    print("🔧 Health check: http://127.0.0.1:8000/api/health")
    print("=" * 50)
    
    # Start the server
    uvicorn.run(
        app, 
        host="127.0.0.1", 
        port=8000, 
        log_level="info",
        access_log=True
    )
    
except Exception as e:
    print(f"❌ Error starting server: {e}")
    import traceback
    traceback.print_exc()
    input("Press Enter to exit...")
    sys.exit(1)