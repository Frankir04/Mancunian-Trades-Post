#!/usr/bin/env python3

import requests
import sys

def test_health():
    try:
        # Test health endpoint
        response = requests.get('http://127.0.0.1:8000/api/health', timeout=5)
        print(f"Health endpoint status: {response.status_code}")
        print(f"Response: {response.text}")
        return response.status_code == 200
    except Exception as e:
        print(f"Error testing health: {e}")
        return False

def test_root():
    try:
        # Test root endpoint
        response = requests.get('http://127.0.0.1:8000/', timeout=5)
        print(f"Root endpoint status: {response.status_code}")
        print(f"Response: {response.text}")
        return response.status_code == 200
    except Exception as e:
        print(f"Error testing root: {e}")
        return False

if __name__ == "__main__":
    print("Testing backend endpoints...")
    
    root_ok = test_root()
    health_ok = test_health()
    
    if root_ok and health_ok:
        print("✅ Backend is healthy!")
        sys.exit(0)
    else:
        print("❌ Backend has issues")
        sys.exit(1)