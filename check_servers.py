#!/usr/bin/env python3
"""
Quick Server Status Check
"""
import requests
import time

def check_servers():
    print("🔍 CHECKING SERVER STATUS...")
    print("=" * 40)
    
    # Check Frontend
    try:
        response = requests.get("http://localhost:3001", timeout=5)
        print(f"✅ Frontend (3001): ONLINE - Status {response.status_code}")
    except Exception as e:
        print(f"❌ Frontend (3001): OFFLINE - {e}")
    
    # Check Backend Health
    try:
        response = requests.get("http://127.0.0.1:8000/api/health", timeout=5)
        print(f"✅ Backend Health (8000): ONLINE - Status {response.status_code}")
        print(f"   Response: {response.text}")
    except Exception as e:
        print(f"❌ Backend Health (8000): OFFLINE - {e}")
    
    # Check Backend Docs
    try:
        response = requests.get("http://127.0.0.1:8000/docs", timeout=5)
        print(f"✅ Backend Docs (8000): ONLINE - Status {response.status_code}")
    except Exception as e:
        print(f"❌ Backend Docs (8000): OFFLINE - {e}")
    
    print("=" * 40)
    print("🎯 WEBSITE STATUS:")
    print("   Frontend: http://localhost:3001")
    print("   Backend API: http://127.0.0.1:8000")
    print("   API Docs: http://127.0.0.1:8000/docs")

if __name__ == "__main__":
    check_servers()