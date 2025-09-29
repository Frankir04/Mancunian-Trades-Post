#!/usr/bin/env python3

import requests
import sys

def test_backend():
    headers = {
        'Host': '127.0.0.1:8000',
        'User-Agent': 'TestClient/1.0'
    }
    
    try:
        # Test health endpoint with proper headers
        response = requests.get('http://127.0.0.1:8000/api/health', headers=headers, timeout=5)
        print(f"Health endpoint status: {response.status_code}")
        if response.status_code == 200:
            print(f"✅ Backend health check passed: {response.text}")
            return True
        else:
            print(f"❌ Health check failed: {response.text}")
            return False
    except Exception as e:
        print(f"❌ Error testing backend: {e}")
        return False

if __name__ == "__main__":
    print("Testing backend with proper headers...")
    if test_backend():
        print("🎉 Backend is fully functional!")
        sys.exit(0)
    else:
        print("💥 Backend needs attention")
        sys.exit(1)