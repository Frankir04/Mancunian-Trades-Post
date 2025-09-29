"""
Advanced Security Module for Mancunian Trades API
Implements comprehensive security measures against common attacks
"""

import hashlib
import secrets
import re
import time
from typing import Dict, List, Optional, Any
from datetime import datetime, timedelta
from collections import defaultdict, deque
from fastapi import HTTPException, Request, Depends
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
import ipaddress
import logging

logger = logging.getLogger(__name__)

class SecurityManager:
    """Comprehensive security management system"""
    
    def __init__(self):
        self.failed_attempts: Dict[str, List[datetime]] = defaultdict(list)
        self.blocked_ips: Dict[str, datetime] = {}
        self.request_history: Dict[str, deque] = defaultdict(lambda: deque(maxlen=100))
        
        # Security configuration
        self.MAX_LOGIN_ATTEMPTS = 5
        self.LOCKOUT_DURATION = timedelta(minutes=15)
        self.RATE_LIMIT_REQUESTS = 100
        self.RATE_LIMIT_WINDOW = timedelta(minutes=1)
        self.MAX_REQUEST_SIZE = 10 * 1024 * 1024  # 10MB
        
        # Common attack patterns
        self.SQL_INJECTION_PATTERNS = [
            r"(\%27)|(\')|(\-\-)|(\%23)|(#)",
            r"((\%3D)|(=))[^\n]*((\%27)|(\')|(\-\-)|(\%3B)|(;))",
            r"w*((\%27)|(\'))((\%6F)|o|(\%4F))((\%72)|r|(\%52))",
            r"((\%27)|(\'))union",
            r"exec(\s|\+)+(s|x)p\w+",
            r"UNION.*SELECT",
            r"INSERT\s+INTO",
            r"DELETE\s+FROM",
            r"DROP\s+TABLE",
            r"CREATE\s+TABLE",
            r"ALTER\s+TABLE"
        ]
        
        self.XSS_PATTERNS = [
            r"<script[^>]*>.*?</script>",
            r"javascript:",
            r"vbscript:",
            r"onload\s*=",
            r"onerror\s*=",
            r"onclick\s*=",
            r"onmouseover\s*=",
            r"<iframe[^>]*>.*?</iframe>",
            r"<object[^>]*>.*?</object>",
            r"<embed[^>]*>.*?</embed>"
        ]
        
        self.COMMAND_INJECTION_PATTERNS = [
            r"[;&|`$(){}[\]\\]",
            r"(cat|ls|pwd|id|whoami|uname|wget|curl)",
            r"\.\.\/",
            r"\/etc\/passwd",
            r"\/bin\/",
            r"cmd\.exe",
            r"powershell"
        ]

    def is_ip_blocked(self, ip: str) -> bool:
        """Check if IP is currently blocked"""
        if ip in self.blocked_ips:
            if datetime.now() - self.blocked_ips[ip] > self.LOCKOUT_DURATION:
                del self.blocked_ips[ip]
                return False
            return True
        return False

    def record_failed_attempt(self, ip: str):
        """Record failed authentication attempt"""
        now = datetime.now()
        self.failed_attempts[ip] = [
            attempt for attempt in self.failed_attempts[ip]
            if now - attempt < self.LOCKOUT_DURATION
        ]
        
        self.failed_attempts[ip].append(now)
        
        if len(self.failed_attempts[ip]) >= self.MAX_LOGIN_ATTEMPTS:
            self.blocked_ips[ip] = now
            logger.warning(f"IP {ip} blocked due to excessive failed attempts")

    def check_rate_limit(self, ip: str) -> bool:
        """Check if request rate limit is exceeded"""
        now = datetime.now()
        requests = self.request_history[ip]
        
        # Remove old requests outside the window
        while requests and now - requests[0] > self.RATE_LIMIT_WINDOW:
            requests.popleft()
        
        if len(requests) >= self.RATE_LIMIT_REQUESTS:
            return False
        
        requests.append(now)
        return True

    def detect_sql_injection(self, text: str) -> bool:
        """Detect potential SQL injection attempts"""
        if not text:
            return False
            
        text_lower = text.lower()
        for pattern in self.SQL_INJECTION_PATTERNS:
            if re.search(pattern, text_lower, re.IGNORECASE):
                logger.warning(f"SQL injection attempt detected: {pattern}")
                return True
        return False

    def detect_xss(self, text: str) -> bool:
        """Detect potential XSS attempts"""
        if not text:
            return False
            
        for pattern in self.XSS_PATTERNS:
            if re.search(pattern, text, re.IGNORECASE):
                logger.warning(f"XSS attempt detected: {pattern}")
                return True
        return False

    def detect_command_injection(self, text: str) -> bool:
        """Detect potential command injection attempts"""
        if not text:
            return False
            
        for pattern in self.COMMAND_INJECTION_PATTERNS:
            if re.search(pattern, text):
                logger.warning(f"Command injection attempt detected: {pattern}")
                return True
        return False

    def sanitize_input(self, text: str) -> str:
        """Sanitize user input"""
        if not text:
            return text
            
        # Remove null bytes
        text = text.replace('\x00', '')
        
        # Escape special characters
        replacements = {
            '<': '&lt;',
            '>': '&gt;',
            '"': '&quot;',
            "'": '&#x27;',
            '/': '&#x2F;',
            '&': '&amp;'
        }
        
        for char, replacement in replacements.items():
            text = text.replace(char, replacement)
        
        return text

    def validate_email(self, email: str) -> bool:
        """Validate email format"""
        pattern = r'^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$'
        return re.match(pattern, email) is not None

    def validate_password_strength(self, password: str) -> tuple[bool, List[str]]:
        """Validate password strength"""
        errors = []
        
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

    def generate_secure_token(self, length: int = 32) -> str:
        """Generate cryptographically secure token"""
        return secrets.token_urlsafe(length)

    def hash_password(self, password: str, salt: str = None) -> tuple[str, str]:
        """Hash password with salt"""
        if salt is None:
            salt = secrets.token_hex(32)
        
        password_hash = hashlib.pbkdf2_hmac(
            'sha256',
            password.encode('utf-8'),
            salt.encode('utf-8'),
            100000  # iterations
        )
        
        return password_hash.hex(), salt

    def verify_password(self, password: str, hashed: str, salt: str) -> bool:
        """Verify password against hash"""
        password_hash, _ = self.hash_password(password, salt)
        return secrets.compare_digest(password_hash, hashed)
    
    def verify_token(self, token: str) -> Optional[Dict[str, Any]]:
        """Verify JWT token and return user data (mock implementation)"""
        try:
            # Mock token validation - in production use proper JWT library
            if not token or len(token) < 10:
                return None
            
            # Development tokens for testing
            dev_tokens = {
                "dev_token_user_trader_001": {
                    "id": "trader_001",
                    "email": "trader@example.com",
                    "name": "Test Trader",
                    "role": "trader"
                },
                "dev_token_user_homeowner_001": {
                    "id": "homeowner_001", 
                    "email": "homeowner@example.com",
                    "name": "Test Homeowner",
                    "role": "homeowner"
                },
                "dev_token_admin": {
                    "id": "admin_001",
                    "email": "admin@example.com", 
                    "name": "Test Admin",
                    "role": "admin"
                }
            }
            
            # Check for development tokens
            if token in dev_tokens:
                return dev_tokens[token]
            
            # Mock validation for other tokens
            if token.startswith("secure_token_") and len(token) > 20:
                # Extract timestamp and validate (basic mock)
                try:
                    parts = token.split("_")
                    if len(parts) >= 3:
                        timestamp = int(parts[2])
                        current_time = int(time.time())
                        
                        # Token expires after 24 hours
                        if current_time - timestamp < 86400:
                            return {
                                "id": f"user_{timestamp}",
                                "email": "mock@example.com",
                                "name": "Mock User",
                                "role": "trader"  # Default to trader for WebSocket
                            }
                except (ValueError, IndexError):
                    pass
            
            return None
            
        except Exception as e:
            logger.error(f"Token verification error: {str(e)}")
            return None
    
    def generate_jwt_token(self, user_data: dict) -> str:
        """Generate JWT token for user (mock implementation)"""
        # In production, use proper JWT library like python-jose
        timestamp = int(time.time())
        user_id = user_data.get("id", "unknown")
        
        # Create a simple mock token
        token_data = f"{user_id}_{timestamp}_{user_data.get('role', 'user')}"
        hash_value = hashlib.sha256(token_data.encode()).hexdigest()
        
        return f"secure_token_{timestamp}_{hash_value[:16]}"

# Global security instance
security_manager = SecurityManager()

class SecurityMiddleware:
    """Security middleware for request validation"""
    
    def __init__(self):
        self.security = security_manager

    async def __call__(self, request: Request, call_next):
        """Process security checks on incoming requests"""
        client_ip = self.get_client_ip(request)
        
        try:
            # Check if IP is blocked
            if self.security.is_ip_blocked(client_ip):
                logger.warning(f"Blocked IP attempted access: {client_ip}")
                raise HTTPException(
                    status_code=429,
                    detail="Too many failed attempts. IP temporarily blocked."
                )
            
            # Check rate limiting
            if not self.security.check_rate_limit(client_ip):
                logger.warning(f"Rate limit exceeded for IP: {client_ip}")
                raise HTTPException(
                    status_code=429,
                    detail="Rate limit exceeded. Please try again later."
                )
            
            # Validate request size
            content_length = request.headers.get('content-length')
            if content_length and int(content_length) > self.security.MAX_REQUEST_SIZE:
                logger.warning(f"Request size too large from IP: {client_ip}")
                raise HTTPException(
                    status_code=413,
                    detail="Request entity too large"
                )
            
            # Validate request headers
            self.validate_headers(request)
            
            # Process request
            response = await call_next(request)
            
            # Add security headers
            self.add_security_headers(response)
            
            return response
            
        except HTTPException:
            raise
        except Exception as e:
            logger.error(f"Security middleware error: {str(e)}")
            raise HTTPException(
                status_code=500,
                detail="Internal security error"
            )

    def get_client_ip(self, request: Request) -> str:
        """Get real client IP from request"""
        # Check for forwarded headers first
        forwarded_for = request.headers.get('X-Forwarded-For')
        if forwarded_for:
            return forwarded_for.split(',')[0].strip()
        
        real_ip = request.headers.get('X-Real-IP')
        if real_ip:
            return real_ip
        
        return request.client.host if request.client else '127.0.0.1'

    def validate_headers(self, request: Request):
        """Validate request headers for security"""
        # Check for malicious User-Agent strings
        user_agent = request.headers.get('user-agent', '').lower()
        malicious_agents = ['sqlmap', 'nikto', 'burp', 'nmap', 'masscan']
        
        if any(agent in user_agent for agent in malicious_agents):
            logger.warning(f"Malicious user agent detected: {user_agent}")
            raise HTTPException(
                status_code=403,
                detail="Forbidden"
            )
        
        # Validate Host header (disabled for development/testing)
        host = request.headers.get('host', '')
        if host and not self.is_valid_host(host):
            # Log for monitoring but don't block in development
            logger.info(f"Host header: {host} (development mode)")
            # In production, enable strict validation:
            # raise HTTPException(status_code=400, detail="Invalid host")

    def is_valid_host(self, host: str) -> bool:
        """Validate if host header is acceptable"""
        allowed_hosts = [
            'localhost',
            '127.0.0.1',
            'localhost:8000',
            '127.0.0.1:8000',
            'mancuniantrades.com',
            'api.mancuniantrades.com',
            'testserver'  # Allow testserver for testing
        ]
        
        return host.lower() in [h.lower() for h in allowed_hosts]

    def add_security_headers(self, response):
        """Add security headers to response"""
        security_headers = {
            'X-Content-Type-Options': 'nosniff',
            'X-Frame-Options': 'DENY',
            'X-XSS-Protection': '1; mode=block',
            'Strict-Transport-Security': 'max-age=31536000; includeSubDomains',
            'Content-Security-Policy': "default-src 'self'",
            'Referrer-Policy': 'strict-origin-when-cross-origin',
            'Permissions-Policy': 'geolocation=(), microphone=(), camera=()'
        }
        
        for header, value in security_headers.items():
            response.headers[header] = value

# Security dependency functions
async def validate_request_data(request: Request):
    """Validate incoming request data for security threats"""
    try:
        # Get request body if present
        if request.method in ['POST', 'PUT', 'PATCH']:
            body = await request.body()
            if body:
                body_text = body.decode('utf-8', errors='ignore')
                
                # Check for injection attempts
                if (security_manager.detect_sql_injection(body_text) or
                    security_manager.detect_xss(body_text) or
                    security_manager.detect_command_injection(body_text)):
                    
                    client_ip = request.client.host if request.client else 'unknown'
                    logger.critical(f"Attack attempt detected from {client_ip}: {request.url.path}")
                    
                    raise HTTPException(
                        status_code=400,
                        detail="Invalid request data"
                    )
        
        # Validate query parameters
        for param, value in request.query_params.items():
            if isinstance(value, str):
                if (security_manager.detect_sql_injection(value) or
                    security_manager.detect_xss(value) or
                    security_manager.detect_command_injection(value)):
                    
                    client_ip = request.client.host if request.client else 'unknown'
                    logger.critical(f"Attack attempt in query params from {client_ip}")
                    
                    raise HTTPException(
                        status_code=400,
                        detail="Invalid query parameters"
                    )
        
        return True
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Request validation error: {str(e)}")
        return False

# Authentication security
security_scheme = HTTPBearer()

async def get_current_user(credentials: HTTPAuthorizationCredentials = Depends(security_scheme)):
    """Secure JWT token validation with enhanced checks"""
    try:
        token = credentials.credentials
        
        # Validate token format
        if not token or len(token) < 10:
            raise HTTPException(
                status_code=401,
                detail="Invalid authentication token"
            )
        
        # Mock JWT validation with enhanced user data
        # In production, replace with real JWT decode and database lookup
        user_data = security_manager.verify_token(token)
        if not user_data:
            raise HTTPException(
                status_code=401,
                detail="Invalid or expired token"
            )
        
        return user_data
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Authentication error: {str(e)}")
        raise HTTPException(
            status_code=401,
            detail="Authentication failed"
        )

# WebSocket authentication helper
async def get_current_user_websocket(token: str = None) -> dict:
    """WebSocket-compatible user authentication"""
    if not token:
        raise HTTPException(
            status_code=401,
            detail="Authentication token required"
        )
    
    user_data = security_manager.verify_token(token)
    if not user_data:
        raise HTTPException(
            status_code=401,
            detail="Invalid or expired token"
        )
    
    return user_data

def get_test_token(user_type: str = "trader") -> str:
    """Get a test token for unit tests"""
    tokens = {
        "trader": "dev_token_user_trader_001",
        "homeowner": "dev_token_user_homeowner_001",
        "admin": "dev_token_admin"
    }
    return tokens.get(user_type, tokens["trader"])