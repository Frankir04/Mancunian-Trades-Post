"""
Security Configuration for Mancunian Trades API
Centralized security settings and policies
"""

import os
from typing import List, Dict, Any
from pydantic_settings import BaseSettings
from pydantic import Field

class SecuritySettings(BaseSettings):
    """Security configuration settings"""
    
    # JWT Security
    JWT_SECRET_KEY: str = Field(default="your-super-secret-jwt-key-change-in-production", min_length=32)
    JWT_ALGORITHM: str = "HS256" 
    JWT_EXPIRE_HOURS: int = 24
    JWT_REFRESH_EXPIRE_DAYS: int = 7
    
    # Password Security
    PASSWORD_MIN_LENGTH: int = 8
    PASSWORD_REQUIRE_UPPERCASE: bool = True
    PASSWORD_REQUIRE_LOWERCASE: bool = True
    PASSWORD_REQUIRE_NUMBERS: bool = True
    PASSWORD_REQUIRE_SPECIAL: bool = True
    PASSWORD_HASH_ROUNDS: int = 12
    
    # Rate Limiting
    RATE_LIMIT_PER_MINUTE: int = 60
    RATE_LIMIT_PER_HOUR: int = 1000
    RATE_LIMIT_PER_DAY: int = 10000
    LOGIN_ATTEMPT_LIMIT: int = 5
    LOGIN_LOCKOUT_MINUTES: int = 15
    
    # CORS Settings
    ALLOWED_ORIGINS: List[str] = [
        "http://localhost:3000",
        "http://localhost:3002", 
        "https://mancuniantrades.com",
        "https://www.mancuniantrades.com"
    ]
    ALLOWED_METHODS: List[str] = ["GET", "POST", "PUT", "DELETE", "OPTIONS"]
    ALLOWED_HEADERS: List[str] = [
        "Accept", "Accept-Language", "Content-Language",
        "Content-Type", "Authorization", "X-Requested-With"
    ]
    
    # Trusted Hosts
    TRUSTED_HOSTS: List[str] = [
        "localhost", "127.0.0.1", 
        "mancuniantrades.com", "*.mancuniantrades.com"
    ]
    
    # Security Headers
    SECURITY_HEADERS: Dict[str, str] = {
        "X-Content-Type-Options": "nosniff",
        "X-Frame-Options": "DENY", 
        "X-XSS-Protection": "1; mode=block",
        "Strict-Transport-Security": "max-age=31536000; includeSubDomains; preload",
        "Content-Security-Policy": (
            "default-src 'self'; "
            "script-src 'self' 'unsafe-inline' 'unsafe-eval'; "
            "style-src 'self' 'unsafe-inline'; "
            "img-src 'self' data: https:; "
            "font-src 'self' data:; "
            "connect-src 'self' https:; "
            "frame-ancestors 'none';"
        ),
        "Referrer-Policy": "strict-origin-when-cross-origin",
        "Permissions-Policy": (
            "geolocation=(), microphone=(), camera=(), "
            "payment=(), usb=(), magnetometer=(), gyroscope=()"
        )
    }
    
    # Request Validation
    MAX_REQUEST_SIZE: int = 10 * 1024 * 1024  # 10MB
    MAX_QUERY_PARAMS: int = 50
    MAX_HEADER_SIZE: int = 8192
    REQUEST_TIMEOUT: int = 30
    
    # File Upload Security
    MAX_FILE_SIZE: int = 5 * 1024 * 1024  # 5MB
    ALLOWED_FILE_EXTENSIONS: List[str] = [
        ".jpg", ".jpeg", ".png", ".gif", ".pdf", ".doc", ".docx"
    ]
    UPLOAD_SCAN_VIRUSES: bool = True
    
    # Database Security
    DB_CONNECTION_TIMEOUT: int = 30
    DB_QUERY_TIMEOUT: int = 60
    DB_MAX_CONNECTIONS: int = 20
    DB_SSL_MODE: str = "require"
    
    # Session Security
    SESSION_TIMEOUT_MINUTES: int = 30
    SESSION_SECURE_COOKIE: bool = True
    SESSION_HTTPONLY_COOKIE: bool = True
    SESSION_SAMESITE: str = "lax"
    
    # Audit and Logging
    LOG_SECURITY_EVENTS: bool = True
    LOG_FAILED_LOGINS: bool = True
    LOG_ADMIN_ACTIONS: bool = True
    AUDIT_RETENTION_DAYS: int = 90
    
    # API Security
    API_KEY_REQUIRED: bool = False
    API_KEY_HEADER: str = "X-API-Key"
    API_RATE_LIMIT_BYPASS_KEY: str = "bypass-rate-limit-key"
    
    # Environment Detection
    ENVIRONMENT: str = Field(default="development")
    DEBUG: bool = Field(default=True)
    
    # Encryption
    ENCRYPTION_KEY: str = Field(default="your-encryption-key-32-chars-long", min_length=32)
    
    class Config:
        env_file = ".env"
        env_file_encoding = "utf-8"
        case_sensitive = True
        extra = "allow"  # Allow extra fields from environment

class SecurityPolicies:
    """Security policies and validation rules"""
    
    # SQL Injection patterns
    SQL_INJECTION_PATTERNS = [
        r"(\%27)|(\')|(\-\-)|(\%23)|(#)",
        r"((\%3D)|(=))[^\n]*((\%27)|(\')|(\-\-)|(\%3B)|(;))",
        r"w*((\%27)|(\'))((\%6F)|o|(\%4F))((\%72)|r|(\%52))",
        r"((\%27)|(\'))union",
        r"exec(\s|\+)+(s|x)p\w+",
        r"UNION.*SELECT.*FROM",
        r"INSERT\s+INTO.*VALUES",
        r"DELETE\s+FROM.*WHERE",
        r"DROP\s+(TABLE|DATABASE)",
        r"CREATE\s+(TABLE|DATABASE)",
        r"ALTER\s+TABLE.*ADD",
        r"TRUNCATE\s+TABLE"
    ]
    
    # XSS patterns
    XSS_PATTERNS = [
        r"<script[^>]*>.*?</script>",
        r"javascript\s*:",
        r"vbscript\s*:",
        r"on\w+\s*=",
        r"<iframe[^>]*>.*?</iframe>",
        r"<object[^>]*>.*?</object>",
        r"<embed[^>]*>.*?</embed>",
        r"<link[^>]*>.*?</link>",
        r"<meta[^>]*>.*?</meta>",
        r"<style[^>]*>.*?</style>",
        r"expression\s*\(",
        r"url\s*\(",
        r"@import"
    ]
    
    # Command injection patterns
    COMMAND_INJECTION_PATTERNS = [
        r"[;&|`$(){}[\]\\]",
        r"(cat|ls|pwd|id|whoami|uname|ps|kill)",
        r"(wget|curl|nc|netcat|telnet|ssh)",
        r"(rm|mv|cp|chmod|chown|sudo)",
        r"\.\.\/|\.\.\\",
        r"\/etc\/passwd|\/etc\/shadow",
        r"\/bin\/|\/usr\/bin\/",
        r"cmd\.exe|powershell\.exe",
        r"bash|sh|zsh|fish"
    ]
    
    # Path traversal patterns
    PATH_TRAVERSAL_PATTERNS = [
        r"\.\./",
        r"\.\.\\",
        r"%2e%2e%2f",
        r"%2e%2e\\",
        r"..%2f",
        r"..%5c"
    ]
    
    # Malicious user agents
    MALICIOUS_USER_AGENTS = [
        "sqlmap",
        "nikto", 
        "burpsuite",
        "nmap",
        "masscan",
        "zap",
        "w3af",
        "havij",
        "pangolin",
        "netsparker"
    ]
    
    # Suspicious headers
    SUSPICIOUS_HEADERS = [
        "x-forwarded-host",
        "x-original-url", 
        "x-rewrite-url",
        "x-real-ip",
        "x-cluster-client-ip"
    ]

# Global security settings instance
security_settings = SecuritySettings()

# Security validation functions
def is_secure_environment() -> bool:
    """Check if running in secure environment"""
    return security_settings.ENVIRONMENT.lower() in ["production", "staging"]

def get_security_headers() -> Dict[str, str]:
    """Get security headers for responses"""
    headers = security_settings.SECURITY_HEADERS.copy()
    
    if is_secure_environment():
        # Enhanced security for production
        headers["Strict-Transport-Security"] = "max-age=31536000; includeSubDomains; preload"
        headers["Content-Security-Policy"] = headers["Content-Security-Policy"].replace("'unsafe-inline'", "")
    
    return headers

def validate_file_upload(filename: str, file_size: int) -> tuple[bool, str]:
    """Validate file upload security"""
    # Check file extension
    file_ext = os.path.splitext(filename.lower())[1]
    if file_ext not in security_settings.ALLOWED_FILE_EXTENSIONS:
        return False, f"File type '{file_ext}' not allowed"
    
    # Check file size
    if file_size > security_settings.MAX_FILE_SIZE:
        return False, f"File size exceeds maximum of {security_settings.MAX_FILE_SIZE} bytes"
    
    # Check filename for suspicious characters
    suspicious_chars = ['..', '/', '\\', '<', '>', ':', '|', '?', '*']
    if any(char in filename for char in suspicious_chars):
        return False, "Filename contains invalid characters"
    
    return True, "Valid file"

def get_rate_limits() -> Dict[str, int]:
    """Get current rate limit configuration"""
    return {
        "per_minute": security_settings.RATE_LIMIT_PER_MINUTE,
        "per_hour": security_settings.RATE_LIMIT_PER_HOUR,
        "per_day": security_settings.RATE_LIMIT_PER_DAY,
        "login_attempts": security_settings.LOGIN_ATTEMPT_LIMIT,
        "lockout_minutes": security_settings.LOGIN_LOCKOUT_MINUTES
    }