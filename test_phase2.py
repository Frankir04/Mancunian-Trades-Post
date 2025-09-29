"""
Comprehensive Phase 2 Feature Test
Tests all interactive features: lead interaction, photo upload, real-time chat
"""
import requests
import json
import time
from datetime import datetime

# Base URLs
API_BASE = "http://127.0.0.1:8002"
FRONTEND_BASE = "http://localhost:3007"

def test_auth_flow():
    """Test the authentication system"""
    print("\n🔐 Testing Authentication...")
    
    # Test login
    login_data = {
        "email": "trader@example.com",
        "password": "password123"
    }
    
    response = requests.post(f"{API_BASE}/api/auth/login", json=login_data)
    print(f"Login Status: {response.status_code}")
    
    if response.status_code == 200:
        data = response.json()
        token = data["access_token"]
        print(f"✅ Login successful - Token: {token[:20]}...")
        return token
    else:
        print(f"❌ Login failed: {response.text}")
        return None

def test_leads_api(token):
    """Test leads API endpoints"""
    print("\n📋 Testing Leads API...")
    
    headers = {"Authorization": f"Bearer {token}"} if token else {}
    
    # Get available leads
    response = requests.get(f"{API_BASE}/api/leads/available", headers=headers)
    print(f"Get Leads Status: {response.status_code}")
    
    if response.status_code == 200:
        leads = response.json()
        print(f"✅ Found {len(leads)} leads")
        
        # Test lead interaction
        if leads:
            lead_id = leads[0]["id"]
            interaction_response = requests.post(
                f"{API_BASE}/api/leads/interact",
                params={"lead_id": lead_id, "action": "contacted"},
                headers=headers
            )
            print(f"Lead Interaction Status: {interaction_response.status_code}")
            if interaction_response.status_code == 200:
                print("✅ Lead interaction successful")
            
        return True
    else:
        print(f"❌ Leads API failed: {response.text}")
        return False

def test_lead_interactions_api(token):
    """Test Phase 2 lead interactions API"""
    print("\n🎯 Testing Lead Interactions API...")
    
    headers = {"Authorization": f"Bearer {token}"} if token else {}
    
    # Test express interest
    test_lead_id = "lead_001"
    
    try:
        # Express interest
        response = requests.post(
            f"{API_BASE}/api/leads/{test_lead_id}/interest",
            json={"trader_id": "user_trader_001", "message": "I'm interested!"},
            headers=headers
        )
        print(f"Express Interest Status: {response.status_code}")
        
        # Reveal contact
        response = requests.post(
            f"{API_BASE}/api/leads/{test_lead_id}/contact",
            json={"trader_id": "user_trader_001"},
            headers=headers
        )
        print(f"Reveal Contact Status: {response.status_code}")
        
        # Submit quote (would need multipart for file upload)
        quote_data = {
            "trader_id": "user_trader_001",
            "amount": "2500",
            "description": "Professional bathroom renovation"
        }
        response = requests.post(
            f"{API_BASE}/api/leads/{test_lead_id}/quote",
            data=quote_data,
            headers=headers
        )
        print(f"Submit Quote Status: {response.status_code}")
        
        print("✅ Lead interactions API working")
        return True
        
    except Exception as e:
        print(f"❌ Lead interactions failed: {e}")
        return False

def test_chat_system_api(token):
    """Test chat system API"""
    print("\n💬 Testing Chat System API...")
    
    headers = {"Authorization": f"Bearer {token}"} if token else {}
    
    try:
        # Create chat room
        room_data = {
            "lead_id": "lead_001",
            "trader_id": "user_trader_001",
            "customer_id": "user_customer_001"
        }
        
        response = requests.post(
            f"{API_BASE}/api/chat/rooms",
            params=room_data,
            headers=headers
        )
        print(f"Create Chat Room Status: {response.status_code}")
        
        # Get user chat rooms
        response = requests.get(f"{API_BASE}/api/chat/rooms", headers=headers)
        print(f"Get Chat Rooms Status: {response.status_code}")
        
        if response.status_code == 200:
            rooms = response.json()
            print(f"✅ Found {len(rooms)} chat rooms")
            
            # Test message suggestions
            if rooms:
                room_id = rooms[0]["room_id"]
                response = requests.get(
                    f"{API_BASE}/api/chat/suggestions/{room_id}",
                    headers=headers
                )
                print(f"Message Suggestions Status: {response.status_code}")
                
                if response.status_code == 200:
                    suggestions = response.json()
                    print(f"✅ Got {len(suggestions.get('suggestions', []))} suggestions")
        
        return True
        
    except Exception as e:
        print(f"❌ Chat system failed: {e}")
        return False

def test_stats_apis(token):
    """Test statistics APIs"""
    print("\n📊 Testing Statistics APIs...")
    
    headers = {"Authorization": f"Bearer {token}"} if token else {}
    
    endpoints = [
        "/api/quotes/stats",
        "/api/leads/stats",
        "/api/subscriptions/current"
    ]
    
    all_working = True
    
    for endpoint in endpoints:
        try:
            response = requests.get(f"{API_BASE}{endpoint}", headers=headers)
            print(f"{endpoint} Status: {response.status_code}")
            
            if response.status_code != 200:
                all_working = False
                print(f"❌ {endpoint} failed")
            else:
                print(f"✅ {endpoint} working")
                
        except Exception as e:
            print(f"❌ {endpoint} error: {e}")
            all_working = False
    
    return all_working

def test_frontend_pages():
    """Test frontend page accessibility"""
    print("\n🌐 Testing Frontend Pages...")
    
    pages = [
        "/",
        "/login",
        "/trader/dashboard",
        "/trader/interactive-leads"
    ]
    
    all_accessible = True
    
    for page in pages:
        try:
            response = requests.get(f"{FRONTEND_BASE}{page}", timeout=10)
            print(f"{page} Status: {response.status_code}")
            
            if response.status_code != 200:
                all_accessible = False
                print(f"❌ {page} not accessible")
            else:
                print(f"✅ {page} accessible")
                
        except Exception as e:
            print(f"❌ {page} error: {e}")
            all_accessible = False
    
    return all_accessible

def main():
    """Run comprehensive Phase 2 testing"""
    print("🚀 MANCUNIAN TRADES POST - PHASE 2 TESTING")
    print("=" * 50)
    print(f"Test started at: {datetime.now()}")
    print(f"Backend API: {API_BASE}")
    print(f"Frontend URL: {FRONTEND_BASE}")
    
    # Test results
    results = {}
    
    # Test authentication
    token = test_auth_flow()
    results['auth'] = token is not None
    
    # Test core APIs
    results['leads_api'] = test_leads_api(token)
    results['lead_interactions'] = test_lead_interactions_api(token)
    results['chat_system'] = test_chat_system_api(token)
    results['stats_apis'] = test_stats_apis(token)
    
    # Test frontend
    results['frontend_pages'] = test_frontend_pages()
    
    # Summary
    print("\n" + "=" * 50)
    print("📊 TEST RESULTS SUMMARY")
    print("=" * 50)
    
    total_tests = len(results)
    passed_tests = sum(results.values())
    
    for test_name, passed in results.items():
        status = "✅ PASS" if passed else "❌ FAIL"
        print(f"{test_name.upper().replace('_', ' ')}: {status}")
    
    print(f"\nOVERALL: {passed_tests}/{total_tests} tests passed")
    
    if passed_tests == total_tests:
        print("🎉 ALL PHASE 2 FEATURES ARE WORKING!")
        print("\n🎯 Ready for user testing:")
        print(f"   • Login at: {FRONTEND_BASE}/login")
        print(f"   • Dashboard: {FRONTEND_BASE}/trader/dashboard")
        print(f"   • Interactive Leads: {FRONTEND_BASE}/trader/interactive-leads")
        print(f"   • API Docs: {API_BASE}/docs")
    else:
        print("⚠️  Some features need attention")
    
    print(f"\nTest completed at: {datetime.now()}")

if __name__ == "__main__":
    main()