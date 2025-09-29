"""
API Test Client to validate frontend-backend integration
"""
import requests
import json

def test_api_endpoints():
    """Test all critical API endpoints"""
    
    base_url = "http://localhost:8000"  # Default FastAPI port
    
    print("🔧 MANCUNIAN TRADES POST - API TESTING")
    print("=" * 50)
    
    # Development test token
    headers = {
        "Authorization": "Bearer dev_token_user_trader_001"
    }
    
    # Test endpoints
    endpoints = [
        ("Health Check", "/api/health", "GET", False),  # False = no auth needed
        ("Available Leads", "/api/leads/available", "GET", True),
        ("Quotes Stats", "/api/quotes/stats", "GET", True), 
        ("Current User", "/api/auth/me", "GET", True),
        ("Current Subscription", "/api/subscriptions/current", "GET", True)
    ]
    
    for name, endpoint, method, requires_auth in endpoints:
        try:
            url = f"{base_url}{endpoint}"
            if requires_auth:
                response = requests.get(url, headers=headers, timeout=5)
            else:
                response = requests.get(url, timeout=5)
            
            if response.status_code == 200:
                try:
                    data = response.json()
                    print(f"✅ {name}: SUCCESS")
                    
                    # Show sample data
                    if name == "Available Leads":
                        leads = data
                        print(f"   📋 Found {len(leads)} leads")
                        if leads:
                            lead = leads[0]
                            print(f"   🎯 Top lead: {lead.get('title', 'N/A')} (Match: {lead.get('match_score', 0)}%)")
                            
                    elif name == "Quotes Stats": 
                        print(f"   📊 Total quotes: {data.get('total_quotes', 0)}")
                        print(f"   💰 Revenue: £{data.get('total_revenue', 0):,.2f}")
                        print(f"   📈 Success rate: {data.get('success_rate', 0)}%")
                        
                    elif name == "Current User":
                        trader_profile = data.get('trader_profile', {})
                        print(f"   👤 User: {data.get('full_name', 'N/A')} ({data.get('email', 'N/A')})")
                        print(f"   🏢 Business: {trader_profile.get('business_name', 'N/A')}")
                        print(f"   ⭐ Rating: {trader_profile.get('avg_rating', 0)}/5")
                        
                    elif name == "Current Subscription":
                        print(f"   💎 Tier: {data.get('tier', 'N/A')}")
                        print(f"   📋 Leads: {data.get('leads_remaining', 0)}/{data.get('leads_limit', 0)}")
                except ValueError as e:
                    print(f"❌ {name}: Invalid JSON response - {str(e)}")
            else:
                try:
                    error_data = response.json()
                    print(f"❌ {name}: HTTP {response.status_code} - {error_data.get('detail', 'No error detail')}")
                except ValueError:
                    print(f"❌ {name}: HTTP {response.status_code}")
                
        except requests.exceptions.RequestException as e:
            print(f"❌ {name}: Connection failed - {str(e)}")
        
        print()
    
    print("=" * 50)
    print("🎯 TESTING COMPLETE")
    
    # Test login endpoint
    print("\n🔐 TESTING LOGIN ENDPOINT")
    try:
        login_url = f"{base_url}/api/auth/login"
        login_response = requests.post(login_url, json={
            "email": "test@trader.com",
            "password": "password123"
        })
        
        if login_response.status_code == 200:
            login_data = login_response.json()
            print("✅ Login: SUCCESS")
            print(f"   🎟️  Token: {login_data['access_token'][:20]}...")
            print(f"   👤 User: {login_data['user']['full_name']}")
        else:
            print(f"❌ Login: HTTP {login_response.status_code}")
            
    except Exception as e:
        print(f"❌ Login: {str(e)}")

if __name__ == "__main__":
    test_api_endpoints()