#!/usr/bin/env python3
"""
Comprehensive System Test Runner
Tests all components of the Mancunian Trades Post system
"""

import sys
import subprocess
import requests
import time
from pathlib import Path
from typing import Dict, Optional, Tuple, List, Union

class SystemTestRunner:
    def __init__(self) -> None:
        self.results: Dict[str, bool] = {
            'frontend_jest': False,
            'frontend_build': False,
            'frontend_server': False,
            'backend_health': False,
            'api_endpoints': False,
            'e2e_core': False
        }
        self.frontend_path = Path("c:/Users/franc/OneDrive/Desktop/Main Mancunian Trades Post Code/Frontend Code")
        self.backend_path = Path("c:/Users/franc/OneDrive/Desktop/Main Mancunian Trades Post Code/Backend Code")
        
    def run_command(self, cmd: Union[str, List[str]], cwd: Optional[Path] = None, timeout: int = 60) -> Tuple[bool, str, str]:
        """Run command and capture output"""
        try:
            result = subprocess.run(
                cmd, 
                shell=True, 
                cwd=cwd, 
                capture_output=True, 
                text=True, 
                timeout=timeout
            )
            return result.returncode == 0, result.stdout, result.stderr
        except subprocess.TimeoutExpired:
            return False, "", "Command timed out"
        except Exception as e:
            return False, "", str(e)
    
    def test_frontend_jest(self) -> bool:
        """Test Jest unit tests"""
        print("🧪 Running Jest unit tests...")
        success, _stdout, stderr = self.run_command(
            "npm test -- --passWithNoTests --watchAll=false", 
            cwd=self.frontend_path
        )
        if success:
            print("✅ Jest tests passed")
            self.results['frontend_jest'] = True
        else:
            error_msg = stderr[:200] if stderr else "Unknown error"
            print(f"❌ Jest tests failed: {error_msg}...")
        return success
    
    def test_frontend_build(self) -> bool:
        """Test Next.js build"""
        print("🏗️  Testing Next.js build...")
        success, _stdout, stderr = self.run_command(
            "npm run build", 
            cwd=self.frontend_path
        )
        if success:
            print("✅ Frontend build successful")
            self.results['frontend_build'] = True
        else:
            error_msg = stderr[:200] if stderr else "Unknown error"
            print(f"❌ Frontend build failed: {error_msg}...")
        return success
    
    def test_frontend_server(self) -> bool:
        """Test frontend server startup"""
        print("🚀 Testing frontend server...")
        
        # Try to check if server is already running on 3001
        try:
            response = requests.get("http://localhost:3001", timeout=5)
            if response.status_code == 200:
                print("✅ Frontend server is running on port 3001")
                self.results['frontend_server'] = True
                return True
        except:
            pass
        
        # Try port 3000 as backup
        try:
            response = requests.get("http://localhost:3000", timeout=5)
            if response.status_code == 200:
                print("✅ Frontend server is running on port 3000")
                self.results['frontend_server'] = True
                return True
        except:
            pass
        
        print("❌ Frontend server not accessible on port 3000 or 3001")
        return False
    
    def test_backend_health(self) -> bool:
        """Test backend health endpoint"""
        print("🏥 Testing backend health...")
        
        for port in [8000, 8001]:
            try:
                response = requests.get(f"http://localhost:{port}/health", timeout=10)
                if response.status_code == 200:
                    health_data = response.json()
                    print(f"✅ Backend health check passed on port {port}: {health_data}")
                    self.results['backend_health'] = True
                    return True
            except Exception as e:
                print(f"⚠️  Backend not accessible on port {port}: {e}")
        
        print("❌ Backend health check failed on all ports")
        return False
    
    def test_api_endpoints(self) -> bool:
        """Test key API endpoints"""
        print("🔗 Testing key API endpoints...")
        
        endpoints_to_test = [
            "http://localhost:3001/api/health",
            "http://localhost:3001/api/jobs",
            "http://localhost:3000/api/health",
            "http://localhost:3000/api/jobs"
        ]
        
        for endpoint in endpoints_to_test:
            try:
                response = requests.get(endpoint, timeout=5)
                if response.status_code in [200, 405]:  # 405 is OK for GET on POST endpoints
                    print(f"✅ API endpoint accessible: {endpoint}")
                    self.results['api_endpoints'] = True
                    return True
            except Exception as e:
                print(f"⚠️  API endpoint failed: {endpoint} - {e}")
        
        print("❌ No API endpoints accessible")
        return False
    
    def test_e2e_basic(self) -> bool:
        """Test basic E2E functionality"""
        print("🎭 Testing basic E2E (homepage load)...")
        
        # Simple test: try to load homepage
        for port in [3001, 3000]:
            try:
                response = requests.get(f"http://localhost:{port}", timeout=10)
                if response.status_code == 200 and "Mancunian" in response.text:
                    print(f"✅ Homepage loads successfully on port {port}")
                    self.results['e2e_core'] = True
                    return True
            except Exception as e:
                print(f"⚠️  Homepage test failed on port {port}: {e}")
        
        print("❌ Homepage not accessible")
        return False
    
    def run_all_tests(self) -> Dict[str, bool]:
        """Run all system tests"""
        print("=" * 60)
        print("🚀 COMPREHENSIVE SYSTEM TESTS - MANCUNIAN TRADES POST")
        print("=" * 60)
        
        tests = [
            ("Frontend Jest Tests", self.test_frontend_jest),
            ("Frontend Build", self.test_frontend_build),
            ("Frontend Server", self.test_frontend_server),
            ("Backend Health", self.test_backend_health),
            ("API Endpoints", self.test_api_endpoints),
            ("E2E Core", self.test_e2e_basic)
        ]
        
        passed = 0
        total = len(tests)
        
        for test_name, test_func in tests:
            print(f"\n📋 {test_name}...")
            if test_func():
                passed += 1
            time.sleep(1)  # Brief pause between tests
        
        # Summary
        print("\n" + "=" * 60)
        print("📊 TEST SUMMARY")
        print("=" * 60)
        
        for key, status in self.results.items():
            status_icon = "✅" if status else "❌"
            print(f"{status_icon} {key.replace('_', ' ').title()}: {'PASS' if status else 'FAIL'}")
        
        success_rate = (passed / total) * 100
        print(f"\n🎯 Overall Success Rate: {success_rate:.1f}% ({passed}/{total})")
        
        if success_rate >= 80:
            print("🎉 SYSTEM STATUS: EXCELLENT - Ready for production!")
        elif success_rate >= 60:
            print("⚠️  SYSTEM STATUS: GOOD - Minor issues to resolve")
        else:
            print("🔧 SYSTEM STATUS: NEEDS ATTENTION - Several issues require fixing")
        
        return self.results

if __name__ == "__main__":
    runner = SystemTestRunner()
    results = runner.run_all_tests()
    
    # Exit with appropriate code
    if all(results.values()):
        sys.exit(0)  # All tests passed
    else:
        sys.exit(1)  # Some tests failed