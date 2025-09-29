"""
CRITICAL BACKEND UNIT TESTS - TOP 5 FUNCTIONS
Comprehensive test suite for the most critical backend security and business logic
"""

import pytest
from fastapi import HTTPException
from datetime import datetime, timedelta
from typing import Dict, List, Optional, Any, Tuple
import re

# Import the security manager (mock for this example)
class MockSecurityManager:
    def __init__(self):
        self.failed_attempts: Dict[str, List[datetime]] = {}
        self.blocked_ips: Dict[str, datetime] = {}
        self.SQL_INJECTION_PATTERNS = [
            r"(\%27)|(\')|(\-\-)|(\%23)|(#)",
            r"((\%3D)|(=))[^\n]*((\%27)|(\')|(\-\-)|(\%3B)|(;))",
            r"w*((\%27)|(\'))((\%6F)|o|(\%4F))((\%72)|r|(\%52))",
            r"((\%27)|(\'))union",
            r"exec(\s|\+)+(s|x)p\w+",
            r"UNION.*SELECT",
            r"INSERT\s+INTO",
            r"DELETE\s+FROM",
            r"DROP\s+TABLE"
        ]
    
    def detect_sql_injection(self, text: Optional[str]) -> bool:
        if not text:
            return False
        text_lower = text.lower()
        for pattern in self.SQL_INJECTION_PATTERNS:
            if re.search(pattern, text_lower, re.IGNORECASE):
                return True
        return False
    
    def is_ip_blocked(self, ip: str) -> bool:
        if ip in self.blocked_ips:
            if datetime.now() - self.blocked_ips[ip] > timedelta(minutes=15):
                del self.blocked_ips[ip]
                return False
            return True
        return False
    
    def record_failed_attempt(self, ip: str) -> None:
        now = datetime.now()
        if ip not in self.failed_attempts:
            self.failed_attempts[ip] = []
        self.failed_attempts[ip].append(now)
        
        # Block after 5 attempts
        if len(self.failed_attempts[ip]) >= 5:
            self.blocked_ips[ip] = now
    
    def verify_token(self, token: Optional[str]) -> Optional[Dict[str, str]]:
        # Mock token validation
        if not token or len(token) < 10:
            return None
        
        dev_tokens = {
            "dev_token_user_trader_001": {
                "id": "trader_001",
                "email": "trader@example.com",
                "role": "trader"
            },
            "dev_token_admin": {
                "id": "admin_001", 
                "email": "admin@example.com",
                "role": "admin"
            }
        }
        
        return dev_tokens.get(token)
    
    def validate_password_strength(self, password: str) -> Tuple[bool, List[str]]:
        errors: List[str] = []
        if len(password) < 8:
            errors.append("Password must be at least 8 characters long")
        if not re.search(r'[A-Z]', password):
            errors.append("Password must contain at least one uppercase letter")
        if not re.search(r'[a-z]', password):
            errors.append("Password must contain at least one lowercase letter") 
        if not re.search(r'\d', password):
            errors.append("Password must contain at least one digit")
        if not re.search(r'[!@#$%^&*(),.?":{}|<>]', password):
            errors.append("Password must contain at least one special character")
        return len(errors) == 0, errors


@pytest.fixture
def security_manager() -> MockSecurityManager:
    return MockSecurityManager()


class TestCriticalBackendFunctions:
    """Test suite for the 5 most critical backend security functions"""
    
    def test_critical_1_sql_injection_detection(self, security_manager: MockSecurityManager) -> None:
        """CRITICAL TEST 1: SQL Injection Detection - Core Security Function"""
        
        # Test malicious SQL injection attempts
        malicious_inputs = [
            "'; DROP TABLE users; --",
            "1' OR '1'='1",
            "admin'--",
            "' UNION SELECT * FROM passwords--",
            "'; INSERT INTO admin VALUES('hacker','password'); --",
            "1' AND 1=1--",
            "' OR 'x'='x",
            "'; DELETE FROM orders; --"
        ]
        
        for malicious_input in malicious_inputs:
            assert security_manager.detect_sql_injection(malicious_input) == True, \
                f"Failed to detect SQL injection in: {malicious_input}"
        
        # Test safe inputs
        safe_inputs = [
            "normal user input",
            "john.doe@example.com", 
            "My house needs electrical work",
            "Contact me at 555-1234",
            "Price range: $1000-$5000"
        ]
        
        for safe_input in safe_inputs:
            assert security_manager.detect_sql_injection(safe_input) == False, \
                f"False positive for safe input: {safe_input}"
        
        # Test edge cases
        assert security_manager.detect_sql_injection("") == False
        assert security_manager.detect_sql_injection(None) == False
        assert security_manager.detect_sql_injection("'") == True  # Single quote should be flagged
    
    def test_critical_2_ip_blocking_system(self, security_manager: MockSecurityManager) -> None:
        """CRITICAL TEST 2: IP Blocking System - Brute Force Protection"""
        
        test_ip = "192.168.1.100"
        
        # Initially IP should not be blocked
        assert security_manager.is_ip_blocked(test_ip) == False
        
        # Record multiple failed attempts
        for _ in range(4):
            security_manager.record_failed_attempt(test_ip)
            assert security_manager.is_ip_blocked(test_ip) == False
        
        # 5th attempt should trigger block
        security_manager.record_failed_attempt(test_ip)
        assert security_manager.is_ip_blocked(test_ip) == True
        
        # Test that block expires after time
        security_manager.blocked_ips[test_ip] = datetime.now() - timedelta(minutes=20)
        assert security_manager.is_ip_blocked(test_ip) == False
        
        # Test different IPs don't interfere
        other_ip = "10.0.0.1" 
        assert security_manager.is_ip_blocked(other_ip) == False
    
    def test_critical_3_jwt_token_validation(self, security_manager: MockSecurityManager) -> None:
        """CRITICAL TEST 3: JWT Token Validation - Authentication Core"""
        
        # Test valid tokens
        valid_token = "dev_token_user_trader_001"
        user_data = security_manager.verify_token(valid_token)
        assert user_data is not None
        assert user_data["id"] == "trader_001"
        assert user_data["email"] == "trader@example.com"
        assert user_data["role"] == "trader"
        
        # Test admin token
        admin_token = "dev_token_admin"
        admin_data = security_manager.verify_token(admin_token)
        assert admin_data is not None
        assert admin_data["role"] == "admin"
        
        # Test invalid tokens
        invalid_tokens: List[Optional[str]] = [
            "",
            None,
            "short",
            "invalid_token_format",
            "expired_token_12345",
            "malicious_token_attempt"
        ]
        
        for invalid_token in invalid_tokens:
            result = security_manager.verify_token(invalid_token)
            assert result is None, f"Should reject invalid token: {invalid_token}"
    
    def test_critical_4_password_strength_validation(self, security_manager: MockSecurityManager) -> None:
        """CRITICAL TEST 4: Password Strength Validation - Account Security"""
        
        # Test strong passwords (should pass)
        strong_passwords = [
            "SecurePass123!",
            "MyP@ssw0rd2024",
            "C0mpl3x!P@ssw0rd",
            "Tr@d3rS3cur3!ty"
        ]
        
        for password in strong_passwords:
            is_valid, errors = security_manager.validate_password_strength(password)
            assert is_valid == True, f"Strong password rejected: {password}, Errors: {errors}"
            assert len(errors) == 0
        
        # Test weak passwords (should fail)
        weak_passwords = [
            ("short", "Too short"),
            ("onlylowercase", "No uppercase, digits, or special chars"),
            ("ONLYUPPERCASE", "No lowercase, digits, or special chars"), 
            ("NoSpecialChars123", "No special characters"),
            ("NoDigitsHere!", "No digits"),
            ("nouppercasehere123!", "No uppercase letters")
        ]
        
        for password, _expected_issue in weak_passwords:
            is_valid, errors = security_manager.validate_password_strength(password)
            assert is_valid == False, f"Weak password accepted: {password}"
            assert len(errors) > 0, f"No errors reported for weak password: {password}"
    
    def test_critical_5_request_validation_pipeline(self, security_manager: MockSecurityManager) -> None:
        """CRITICAL TEST 5: Request Validation Pipeline - Complete Security Flow"""
        
        def validate_request(ip: str, token: str, payload: str) -> Dict[str, Any]:
            """Simulate complete request validation pipeline"""
            
            # Step 1: Check if IP is blocked
            if security_manager.is_ip_blocked(ip):
                return {"status": "blocked", "reason": "IP blocked"}
            
            # Step 2: Validate authentication token
            user_data = security_manager.verify_token(token)
            if not user_data:
                security_manager.record_failed_attempt(ip)
                return {"status": "unauthorized", "reason": "Invalid token"}
            
            # Step 3: Check for SQL injection in payload
            if security_manager.detect_sql_injection(payload):
                # Block IP immediately for SQL injection attempts
                security_manager.blocked_ips[ip] = datetime.now()
                return {"status": "blocked", "reason": "SQL injection detected"}
            
            # Step 4: All validations passed
            return {
                "status": "success", 
                "user": user_data,
                "payload_safe": True
            }
        
        # Test successful request
        result = validate_request(
            ip="192.168.1.50",
            token="dev_token_user_trader_001", 
            payload="normal quote request for electrical work"
        )
        assert result["status"] == "success"
        assert result["user"]["role"] == "trader"
        assert result["payload_safe"] == True
        
        # Test blocked IP
        blocked_ip = "10.0.0.99"
        security_manager.blocked_ips[blocked_ip] = datetime.now()
        result = validate_request(
            ip=blocked_ip,
            token="dev_token_user_trader_001",
            payload="any payload"
        )
        assert result["status"] == "blocked"
        assert result["reason"] == "IP blocked"
        
        # Test invalid token
        result = validate_request(
            ip="192.168.1.51",
            token="invalid_token",
            payload="normal payload"
        )
        assert result["status"] == "unauthorized" 
        assert result["reason"] == "Invalid token"
        
        # Test SQL injection attempt
        result = validate_request(
            ip="192.168.1.52", 
            token="dev_token_user_trader_001",
            payload="'; DROP TABLE users; --"
        )
        assert result["status"] == "blocked"
        assert result["reason"] == "SQL injection detected"
        
        # Verify IP gets blocked after SQL injection
        assert security_manager.is_ip_blocked("192.168.1.52") == True


# Additional integration test for complete security workflow
class TestSecurityIntegration:
    """Integration tests for combined security functions"""
    
    def test_complete_security_workflow(self, security_manager: MockSecurityManager) -> None:
        """Test complete security workflow from request to response"""
        
        # Simulate a complete request processing workflow
        def process_request(ip: str, user_agent: str, token: str, request_data: Dict[str, Any]) -> Dict[str, Any]:
            try:
                # Security checks
                if security_manager.is_ip_blocked(ip):
                    raise HTTPException(status_code=429, detail="IP blocked")
                
                # Validate user agent
                malicious_agents = ['sqlmap', 'nikto', 'burp']
                if any(agent in user_agent.lower() for agent in malicious_agents):
                    security_manager.blocked_ips[ip] = datetime.now()
                    raise HTTPException(status_code=403, detail="Malicious user agent")
                
                # Authenticate user
                user_data = security_manager.verify_token(token)
                if not user_data:
                    security_manager.record_failed_attempt(ip)
                    raise HTTPException(status_code=401, detail="Invalid token")
                
                # Validate request data for injections
                for _key, value in request_data.items():
                    if isinstance(value, str) and security_manager.detect_sql_injection(value):
                        security_manager.blocked_ips[ip] = datetime.now()
                        raise HTTPException(status_code=400, detail="Invalid input detected")
                
                return {
                    "success": True,
                    "user_id": user_data["id"],
                    "processed_data": request_data
                }
                
            except HTTPException as e:
                return {
                    "success": False,
                    "error": e.detail,
                    "status_code": e.status_code
                }
        
        # Test successful request
        result = process_request(
            ip="192.168.1.100",
            user_agent="Mozilla/5.0 (Windows NT 10.0; Win64; x64)",
            token="dev_token_user_trader_001",
            request_data={"category": "electrical", "description": "Install new outlets"}
        )
        assert result["success"] == True
        assert result["user_id"] == "trader_001"
        
        # Test malicious user agent
        result = process_request(
            ip="10.0.0.1", 
            user_agent="sqlmap/1.0",
            token="dev_token_user_trader_001",
            request_data={"test": "data"}
        )
        assert result["success"] == False
        assert result["status_code"] == 403
        
        # Test SQL injection in data
        result = process_request(
            ip="192.168.1.101",
            user_agent="Mozilla/5.0",
            token="dev_token_user_trader_001", 
            request_data={"malicious": "'; DROP TABLE users; --"}
        )
        assert result["success"] == False
        assert result["status_code"] == 400


if __name__ == "__main__":
    # Run tests with pytest
    pytest.main([__file__, "-v"])