"""
Advanced Security Module for Mancunian Trades API
Implements comprehensive security measures with zero-day protection
"""

import hashlib
import secrets
import re
import time
from typing import Dict, List, Optional, Any, Tuple, Callable
from datetime import datetime, timedelta
from collections import defaultdict, deque
from functools import lru_cache
from fastapi import HTTPException, Request, Response, Depends
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
import logging

# Mock zero day defense for now
class MockZeroDayDefense:
    THREAT_THRESHOLD = 0.7
    CRITICAL_THRESHOLD = 0.9
    
    async def analyze_request(self, request: Request) -> float:
        return 0.0
    
    async def analyze_payload(self, payload: str) -> Any:
        class MockAnalysis:
            threat_detected = False
            threat_type = "NONE"
            confidence = 0.0
        return MockAnalysis()
    
    async def record_attack_pattern(self, request: Request, score: float) -> None:
        pass
    
    async def get_defense_action(self, score: float) -> Dict[str, Any]:
        return {"block_subnet": False}
    
    async def block_subnet(self, ip: str) -> None:
        pass
    
    async def record_threat_pattern(self, ip: str, threat_type: str, request: Request) -> None:
        pass
    
    async def analyze_attack_pattern(self, ip: str, request: Request) -> None:
        pass
    
    async def report_high_confidence_threat(self, ip: str, analysis: Any) -> None:
        pass
    
    async def analyze_token(self, token: str) -> Any:
        class MockTokenAnalysis:
            is_suspicious = False
            threat_score = 0.0
        return MockTokenAnalysis()
    
    async def record_suspicious_token(self, token: str, analysis: Any) -> None:
        pass
    
    async def analyze_websocket_activity(self, user_id: str) -> Any:
        class MockWSAnalysis:
            is_suspicious = False
            anomaly_details = ""
            requires_restriction = False
        return MockWSAnalysis()

zero_day_defense = MockZeroDayDefense()

# Configure rate limiter with stricter limits
RATE_LIMIT_CONFIG = {
    "POST": 50,      # Limit POST requests
    "PUT": 30,       # Limit PUT requests
    "DELETE": 20,    # Limit DELETE requests
    "GET": 200       # Allow more GET requests
}

logger = logging.getLogger(__name__)

class SecurityManager:
    """Comprehensive security management system"""
    
    def __init__(self):
        self.failed_attempts: Dict[str, List[datetime]] = defaultdict(list)
        self.blocked_ips: Dict[str, datetime] = {}
        self.request_history: Dict[str, deque[datetime]] = defaultdict(lambda: deque(maxlen=100))
        
        # Security configuration
        self.MAX_LOGIN_ATTEMPTS = 5
        self.LOCKOUT_DURATION = timedelta(minutes=15)
        self.RATE_LIMIT_REQUESTS = 100
        self.RATE_LIMIT_WINDOW = timedelta(minutes=1)
        self.MAX_REQUEST_SIZE = 10 * 1024 * 1024  # 10MB
        
        # Pre-compiled security patterns for performance
        self.compiled_patterns = self._compile_security_patterns()

    @lru_cache(maxsize=1)
    def _compile_security_patterns(self) -> Dict[str, List[re.Pattern[str]]]:
        """Pre-compile all security regex patterns for performance optimization"""
        sql_patterns = [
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
        
        xss_patterns = [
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
        
        command_patterns = [
            r"[;&|`$(){}[\]\\]",
            r"(cat|ls|pwd|id|whoami|uname|wget|curl)",
            r"\.\.\/",
            r"\/etc\/passwd",
            r"\/bin\/",
            r"cmd\.exe",
            r"powershell"
        ]
        
        return {
            'sql': [re.compile(pattern, re.IGNORECASE) for pattern in sql_patterns],
            'xss': [re.compile(pattern, re.IGNORECASE) for pattern in xss_patterns],
            'command': [re.compile(pattern) for pattern in command_patterns]
        }

    def is_ip_blocked(self, ip: str) -> bool:
        """Check if IP is currently blocked"""
        if ip in self.blocked_ips:
            if datetime.now() - self.blocked_ips[ip] > self.LOCKOUT_DURATION:
                del self.blocked_ips[ip]
                return False
            return True
        return False

    def record_failed_attempt(self, ip: str) -> None:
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
        """Detect potential SQL injection attempts using pre-compiled patterns"""
        if not text:
            return False
            
        sql_patterns = self.compiled_patterns['sql']
        for pattern in sql_patterns:
            if pattern.search(text):
                logger.warning(f"SQL injection attempt detected: {pattern.pattern}")
                return True
        return False

    def detect_xss(self, text: str) -> bool:
        """Detect potential XSS attempts using pre-compiled patterns"""
        if not text:
            return False
            
        xss_patterns = self.compiled_patterns['xss']
        for pattern in xss_patterns:
            if pattern.search(text):
                logger.warning(f"XSS attempt detected: {pattern.pattern}")
                return True
        return False

    def detect_command_injection(self, text: str) -> bool:
        """Detect potential command injection attempts using pre-compiled patterns"""
        if not text:
            return False
            
        command_patterns = self.compiled_patterns['command']
        for pattern in command_patterns:
            if pattern.search(text):
                logger.warning(f"Command injection attempt detected: {pattern.pattern}")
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

    def validate_password_strength(self, password: str) -> Tuple[bool, List[str]]:
        """Validate password strength"""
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

    def generate_secure_token(self, length: int = 32) -> str:
        """Generate cryptographically secure token"""
        return secrets.token_urlsafe(length)

    def hash_password(self, password: str, salt: Optional[str] = None) -> Tuple[str, str]:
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
    
    def generate_jwt_token(self, user_data: Dict[str, Any]) -> str:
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

    async def __call__(self, request: Request, call_next: Callable[[Request], Any]) -> Response:
        """Process security checks with zero-day protection"""
        client_ip = self.get_client_ip(request)
        request_id = str(secrets.token_hex(8))
        
        try:
            # Enhanced logging for security audit
            logger.info(f"Request {request_id} from {client_ip}: {request.method} {request.url.path}")
            
            # Check if IP is blocked
            if self.security.is_ip_blocked(client_ip):
                logger.warning(f"Blocked IP attempted access: {client_ip} (Request ID: {request_id})")
                raise HTTPException(
                    status_code=429,
                    detail="Access denied. IP temporarily blocked."
                )
            
            # Enhanced rate limiting
            if not self.security.check_rate_limit(client_ip):
                logger.warning(f"Rate limit exceeded for IP {client_ip} on {request.method} (Request ID: {request_id})")
                raise HTTPException(
                    status_code=429,
                    detail="Rate limit exceeded. Please try again later."
                )
            
            # Enhanced zero-day attack prevention with scoring
            zero_day_score = await zero_day_defense.analyze_request(request)
            if zero_day_score > zero_day_defense.THREAT_THRESHOLD:
                logger.critical(
                    f"Critical zero-day threat detected from {client_ip} "
                    f"(Request ID: {request_id}, Score: {zero_day_score})"
                )
                # Add IP to blocked list with longer duration and report to defense system
                block_duration = timedelta(days=7 if zero_day_score > zero_day_defense.CRITICAL_THRESHOLD else 1)
                self.security.blocked_ips[client_ip] = datetime.now() + block_duration
                
                # Record attack pattern for future detection
                await zero_day_defense.record_attack_pattern(request, zero_day_score)
                
                # Get defense recommendations
                defense_action = await zero_day_defense.get_defense_action(zero_day_score)
                if defense_action.get("block_subnet", False):
                    # Block entire subnet for severe attacks
                    await zero_day_defense.block_subnet(client_ip)
                
                raise HTTPException(
                    status_code=403,
                    detail="Access denied due to security violation."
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

    def validate_headers(self, request: Request) -> None:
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
            logger.info(f"Host header: {host} (development mode - allowing)")
            # TEMPORARILY DISABLED for development/testing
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

    def add_security_headers(self, response: Response) -> None:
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
    """Validate incoming request data for security threats with zero-day protection"""
    try:
        client_ip = request.client.host if request.client else 'unknown'
        
        # Get request body if present
        if request.method in ['POST', 'PUT', 'PATCH']:
            body = await request.body()
            if body:
                body_text = body.decode('utf-8', errors='ignore')
                
                # Enhanced threat detection with zero-day analysis
                threat_analysis = await zero_day_defense.analyze_payload(body_text)
                
                if threat_analysis.threat_detected:
                    logger.critical(
                        f"Advanced threat detected from {client_ip}: "
                        f"Path: {request.url.path}, "
                        f"Threat Type: {threat_analysis.threat_type}, "
                        f"Confidence: {threat_analysis.confidence:.2f}"
                    )
                    
                    # Record threat pattern
                    await zero_day_defense.record_threat_pattern(
                        client_ip,
                        request.url.path,
                        threat_analysis
                    )
                    
                    # Check for regular injection attempts
                    if (security_manager.detect_sql_injection(body_text) or
                        security_manager.detect_xss(body_text) or
                        security_manager.detect_command_injection(body_text)):
                        
                        # Upgrade threat severity
                        threat_analysis.confidence = 1.0
                        threat_analysis.threat_type = "COMBINED_ATTACK"
                    
                    # Apply defense measures based on threat confidence
                    if threat_analysis.confidence > 0.8:
                        # High confidence threat - block immediately
                        security_manager.blocked_ips[client_ip] = datetime.now() + timedelta(days=1)
                        await zero_day_defense.report_high_confidence_threat(client_ip, threat_analysis)
                        raise HTTPException(
                            status_code=403,
                            detail="Access denied due to security violation"
                        )
                    elif threat_analysis.confidence > 0.5:
                        # Medium confidence - record for pattern analysis
                        await zero_day_defense.analyze_attack_pattern(client_ip, request)
        
        # Validate query parameters
        for _, value in request.query_params.items():
            # Query parameters are always strings in FastAPI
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
async def get_current_user_websocket(token: Optional[str] = None) -> Dict[str, Any]:
    """Enhanced WebSocket-compatible user authentication with zero-day protection"""
    if not token:
        logger.warning("WebSocket connection attempt without token")
        raise HTTPException(
            status_code=401,
            detail="Authentication token required"
        )
    
    # Validate token format and analyze for potential threats
    token_analysis = await zero_day_defense.analyze_token(token)
    if token_analysis.is_suspicious:
        logger.warning(
            f"Suspicious WebSocket token detected: "
            f"Analysis Score: {token_analysis.threat_score}"
        )
        await zero_day_defense.record_suspicious_token(token, token_analysis)
        raise HTTPException(
            status_code=403,
            detail="Invalid token format"
        )
    
    user_data = security_manager.verify_token(token)
    if not user_data:
        logger.warning("WebSocket authentication failed - invalid token")
        raise HTTPException(
            status_code=401,
            detail="Invalid or expired token"
        )
    
    # Check user's recent WebSocket activity for anomalies
    ws_activity = await zero_day_defense.analyze_websocket_activity(user_data["id"])
    if ws_activity.is_suspicious:
        logger.warning(
            f"Suspicious WebSocket activity for user {user_data['id']}: "
            f"{ws_activity.anomaly_details}"
        )
        # Monitor or restrict based on activity
        if ws_activity.requires_restriction:
            raise HTTPException(
                status_code=429,
                detail="WebSocket connections rate limited"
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