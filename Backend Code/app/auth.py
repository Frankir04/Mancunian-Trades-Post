"""
Enhanced JWT Authentication System
Secure token management with comprehensive security features
"""

from jose import jwt
import hashlib
import secrets
import time
from datetime import datetime, timedelta, timezone
from typing import Optional, Dict, Any, List
from fastapi import HTTPException, Depends, Request
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from passlib.context import CryptContext
import logging
from enum import Enum

from .config.security import security_settings

logger = logging.getLogger(__name__)

class TokenType(Enum):
    ACCESS = "access"
    REFRESH = "refresh"
    RESET = "reset"
    VERIFY = "verify"

class UserRole(Enum):
    USER = "user"
    TRADER = "trader" 
    ADMIN = "admin"
    MODERATOR = "moderator"

class JWTManager:
    """Enhanced JWT token management with security features"""
    
    def __init__(self):
        self.secret_key = security_settings.JWT_SECRET_KEY
        self.algorithm = security_settings.JWT_ALGORITHM
        self.access_token_expire = timedelta(hours=security_settings.JWT_EXPIRE_HOURS)
        self.refresh_token_expire = timedelta(days=security_settings.JWT_REFRESH_EXPIRE_DAYS)
        
        # Token blacklist for logout/revocation
        self.blacklisted_tokens: set = set()
        
        # Rate limiting for token generation
        self.token_generation_attempts: Dict[str, List[datetime]] = {}

    def create_access_token(self, 
                           subject: str, 
                           user_data: Dict[str, Any],
                           expires_delta: Optional[timedelta] = None) -> str:
        """Create secure access token with user data"""
        
        if expires_delta:
            expire = datetime.now(timezone.utc) + expires_delta
        else:
            expire = datetime.now(timezone.utc) + self.access_token_expire
        
        # Create token payload with enhanced security
        payload = {
            "sub": subject,
            "exp": expire,
            "iat": datetime.now(timezone.utc),
            "nbf": datetime.now(timezone.utc),
            "type": TokenType.ACCESS.value,
            "jti": secrets.token_hex(16),  # Unique token ID
            "user_id": user_data.get("user_id"),
            "email": user_data.get("email"),
            "role": user_data.get("role", UserRole.USER.value),
            "permissions": user_data.get("permissions", []),
            "session_id": secrets.token_hex(8)
        }
        
        try:
            token = jwt.encode(payload, self.secret_key, algorithm=self.algorithm)
            logger.info(f"Access token created for user {subject}")
            return token
            
        except Exception as e:
            logger.error(f"Failed to create access token: {str(e)}")
            raise HTTPException(
                status_code=500,
                detail="Failed to generate authentication token"
            )

    def create_refresh_token(self, subject: str, user_id: str) -> str:
        """Create secure refresh token"""
        
        expire = datetime.now(timezone.utc) + self.refresh_token_expire
        
        payload = {
            "sub": subject,
            "exp": expire,
            "iat": datetime.now(timezone.utc),
            "type": TokenType.REFRESH.value,
            "jti": secrets.token_hex(16),
            "user_id": user_id
        }
        
        try:
            token = jwt.encode(payload, self.secret_key, algorithm=self.algorithm)
            logger.info(f"Refresh token created for user {subject}")
            return token
            
        except Exception as e:
            logger.error(f"Failed to create refresh token: {str(e)}")
            raise HTTPException(
                status_code=500,
                detail="Failed to generate refresh token"
            )

    def verify_token(self, token: str, token_type: TokenType = TokenType.ACCESS) -> Dict[str, Any]:
        """Verify and decode JWT token with enhanced security checks"""
        
        try:
            # Check if token is blacklisted
            if token in self.blacklisted_tokens:
                logger.warning("Attempted use of blacklisted token")
                raise HTTPException(
                    status_code=401,
                    detail="Token has been revoked"
                )
            
            # Decode token
            payload = jwt.decode(
                token, 
                self.secret_key, 
                algorithms=[self.algorithm],
                options={
                    "verify_exp": True,
                    "verify_iat": True,
                    "verify_nbf": True
                }
            )
            
            # Verify token type
            if payload.get("type") != token_type.value:
                logger.warning(f"Invalid token type: expected {token_type.value}, got {payload.get('type')}")
                raise HTTPException(
                    status_code=401,
                    detail="Invalid token type"
                )
            
            # Additional security checks
            current_time = datetime.now(timezone.utc)
            
            # Check not before time
            nbf = payload.get("nbf")
            if nbf and datetime.fromtimestamp(nbf, timezone.utc) > current_time:
                raise HTTPException(
                    status_code=401,
                    detail="Token not yet valid"
                )
            
            return payload
            
        except jwt.ExpiredSignatureError:
            logger.warning("Token has expired")
            raise HTTPException(
                status_code=401,
                detail="Token has expired"
            )
        except jwt.InvalidTokenError as e:
            logger.warning(f"Invalid token: {str(e)}")
            raise HTTPException(
                status_code=401,
                detail="Invalid authentication token"
            )
        except Exception as e:
            logger.error(f"Token verification error: {str(e)}")
            raise HTTPException(
                status_code=401,
                detail="Authentication failed"
            )

    def refresh_access_token(self, refresh_token: str) -> Dict[str, str]:
        """Generate new access token from refresh token"""
        
        try:
            payload = self.verify_token(refresh_token, TokenType.REFRESH)
            
            # Get user data (in production, fetch from database)
            user_data = {
                "user_id": payload["user_id"],
                "email": payload["sub"],
                "role": UserRole.USER.value,  # Fetch from database
                "permissions": []  # Fetch from database
            }
            
            new_access_token = self.create_access_token(
                subject=payload["sub"],
                user_data=user_data
            )
            
            return {
                "access_token": new_access_token,
                "token_type": "bearer"
            }
            
        except Exception as e:
            logger.error(f"Token refresh failed: {str(e)}")
            raise HTTPException(
                status_code=401,
                detail="Failed to refresh token"
            )

    def revoke_token(self, token: str):
        """Add token to blacklist"""
        try:
            payload = jwt.decode(
                token, 
                self.secret_key, 
                algorithms=[self.algorithm],
                options={"verify_exp": False}  # Allow expired tokens to be blacklisted
            )
            
            # Add JTI to blacklist
            jti = payload.get("jti")
            if jti:
                self.blacklisted_tokens.add(jti)
                logger.info(f"Token revoked for user {payload.get('sub')}")
            
        except Exception as e:
            logger.warning(f"Failed to revoke token: {str(e)}")

    def cleanup_expired_tokens(self):
        """Remove expired tokens from blacklist (run periodically)"""
        current_time = time.time()
        expired_tokens = set()
        
        for token_jti in self.blacklisted_tokens:
            # In production, store token expiry times to clean up properly
            # For now, this is a placeholder
            pass
        
        self.blacklisted_tokens -= expired_tokens
        logger.info(f"Cleaned up {len(expired_tokens)} expired tokens from blacklist")

class PasswordManager:
    """Enhanced password management with security features"""
    
    def __init__(self):
        self.pwd_context = CryptContext(
            schemes=["bcrypt"],
            deprecated="auto",
            bcrypt__rounds=security_settings.PASSWORD_HASH_ROUNDS
        )

    def hash_password(self, password: str) -> str:
        """Hash password with bcrypt"""
        try:
            return self.pwd_context.hash(password)
        except Exception as e:
            logger.error(f"Password hashing failed: {str(e)}")
            raise HTTPException(
                status_code=500,
                detail="Password processing failed"
            )

    def verify_password(self, plain_password: str, hashed_password: str) -> bool:
        """Verify password against hash"""
        try:
            return self.pwd_context.verify(plain_password, hashed_password)
        except Exception as e:
            logger.error(f"Password verification failed: {str(e)}")
            return False

    def validate_password_strength(self, password: str) -> tuple[bool, List[str]]:
        """Validate password meets security requirements"""
        errors = []
        
        if len(password) < security_settings.PASSWORD_MIN_LENGTH:
            errors.append(f"Password must be at least {security_settings.PASSWORD_MIN_LENGTH} characters long")
        
        if security_settings.PASSWORD_REQUIRE_UPPERCASE and not any(c.isupper() for c in password):
            errors.append("Password must contain at least one uppercase letter")
        
        if security_settings.PASSWORD_REQUIRE_LOWERCASE and not any(c.islower() for c in password):
            errors.append("Password must contain at least one lowercase letter")
        
        if security_settings.PASSWORD_REQUIRE_NUMBERS and not any(c.isdigit() for c in password):
            errors.append("Password must contain at least one number")
        
        if security_settings.PASSWORD_REQUIRE_SPECIAL:
            special_chars = "!@#$%^&*(),.?\":{}|<>"
            if not any(c in special_chars for c in password):
                errors.append("Password must contain at least one special character")
        
        # Check for common weak patterns
        weak_patterns = ["123", "abc", "password", "qwerty"]
        if any(pattern in password.lower() for pattern in weak_patterns):
            errors.append("Password contains common weak patterns")
        
        return len(errors) == 0, errors

    def generate_secure_password(self, length: int = 16) -> str:
        """Generate cryptographically secure password"""
        import string
        
        # Define character sets
        lowercase = string.ascii_lowercase
        uppercase = string.ascii_uppercase
        digits = string.digits
        special = "!@#$%^&*"
        
        # Ensure at least one character from each required set
        password = [
            secrets.choice(lowercase),
            secrets.choice(uppercase), 
            secrets.choice(digits),
            secrets.choice(special)
        ]
        
        # Fill remaining length with random characters
        all_chars = lowercase + uppercase + digits + special
        for _ in range(length - 4):
            password.append(secrets.choice(all_chars))
        
        # Shuffle the password
        secrets.SystemRandom().shuffle(password)
        
        return ''.join(password)

# Global instances
jwt_manager = JWTManager()
password_manager = PasswordManager()
security_bearer = HTTPBearer()

# Authentication dependencies
async def get_current_user(
    request: Request,
    credentials: HTTPAuthorizationCredentials = Depends(security_bearer)
) -> Dict[str, Any]:
    """Get current authenticated user with comprehensive security checks"""
    
    try:
        token = credentials.credentials
        
        # Verify token
        payload = jwt_manager.verify_token(token, TokenType.ACCESS)
        
        # Additional security checks
        client_ip = request.client.host if request.client else 'unknown'
        
        # Log access for security monitoring
        logger.info(f"User access: {payload.get('email')} from {client_ip}")
        
        return {
            "user_id": payload["user_id"],
            "email": payload["sub"],
            "role": payload["role"],
            "permissions": payload.get("permissions", []),
            "session_id": payload.get("session_id")
        }
        
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Authentication error: {str(e)}")
        raise HTTPException(
            status_code=401,
            detail="Authentication failed"
        )

async def get_current_active_user(
    current_user: Dict[str, Any] = Depends(get_current_user)
) -> Dict[str, Any]:
    """Get current active user (additional checks can be added here)"""
    
    # In production, check if user account is active/not suspended
    # if not current_user.get("is_active"):
    #     raise HTTPException(status_code=400, detail="Inactive user account")
    
    return current_user

def require_role(required_role: UserRole):
    """Dependency to require specific user role"""
    
    async def role_checker(current_user: Dict[str, Any] = Depends(get_current_user)):
        user_role = current_user.get("role")
        
        if user_role != required_role.value:
            logger.warning(f"Access denied: user {current_user.get('email')} requires {required_role.value} role")
            raise HTTPException(
                status_code=403,
                detail=f"Insufficient permissions. Required role: {required_role.value}"
            )
        
        return current_user
    
    return role_checker

def require_permission(required_permission: str):
    """Dependency to require specific permission"""
    
    async def permission_checker(current_user: Dict[str, Any] = Depends(get_current_user)):
        user_permissions = current_user.get("permissions", [])
        
        if required_permission not in user_permissions:
            logger.warning(f"Access denied: user {current_user.get('email')} lacks permission {required_permission}")
            raise HTTPException(
                status_code=403,
                detail=f"Insufficient permissions. Required: {required_permission}"
            )
        
        return current_user
    
    return permission_checker

# Multi-factor authentication support
class MFAManager:
    """Multi-factor authentication management"""
    
    def __init__(self):
        self.pending_mfa: Dict[str, Dict] = {}  # In production, use Redis or database
        self.verify_attempts: Dict[str, List[datetime]] = {}  # Track verification attempts
        self.MAX_VERIFY_ATTEMPTS = 5  # Maximum attempts within window
        self.VERIFY_WINDOW = timedelta(minutes=5)  # Time window for attempts
        
    def generate_mfa_secret(self, user_id: str) -> str:
        """Generate TOTP secret for user"""
        import pyotp
        return pyotp.random_base32()
    
    def generate_qr_code_url(self, user_email: str, secret: str) -> str:
        """Generate QR code URL for TOTP setup"""
        import pyotp
        totp = pyotp.TOTP(secret)
        return totp.provisioning_uri(
            name=user_email,
            issuer_name="Mancunian Trades"
        )
    
    def verify_totp(self, user_id: str, secret: str, token: str) -> tuple[bool, Optional[str]]:
        """Verify TOTP token with rate limiting"""
        try:
            # Check rate limiting
            now = datetime.now(timezone.utc)
            user_attempts = self.verify_attempts.get(user_id, [])
            
            # Clean old attempts
            user_attempts = [
                attempt for attempt in user_attempts
                if now - attempt < self.VERIFY_WINDOW
            ]
            
            # Check attempt limit
            if len(user_attempts) >= self.MAX_VERIFY_ATTEMPTS:
                oldest_attempt = min(user_attempts)
                time_until_reset = (oldest_attempt + self.VERIFY_WINDOW - now).total_seconds()
                return False, f"Too many attempts. Try again in {int(time_until_reset)} seconds."
            
            # Record this attempt
            user_attempts.append(now)
            self.verify_attempts[user_id] = user_attempts
            
            # Verify TOTP
            import pyotp
            totp = pyotp.TOTP(secret)
            is_valid = totp.verify(token, valid_window=1)
            
            if is_valid:
                # Clear attempts on successful verification
                self.verify_attempts.pop(user_id, None)
                return True, None
            else:
                attempts_left = self.MAX_VERIFY_ATTEMPTS - len(user_attempts)
                return False, f"Invalid code. {attempts_left} attempts remaining."
                
        except Exception as e:
            logger.error(f"TOTP verification failed: {str(e)}")
            return False, "Verification failed. Please try again."
    
    def require_mfa_setup(self, user_id: str):
        """Mark user as requiring MFA setup"""
        self.pending_mfa[user_id] = {
            "setup_required": True,
            "timestamp": datetime.now(timezone.utc)
        }
    
    def generate_backup_codes(self, count: int = 8) -> List[str]:
        """Generate backup codes for 2FA recovery"""
        codes = []
        for _ in range(count):
            # Generate 10-character backup codes
            code = secrets.token_hex(5).upper()  # 10 hex characters
            # Insert hyphen in middle for readability
            code = f"{code[:5]}-{code[5:]}"
            codes.append(code)
        return codes
    
    def hash_backup_code(self, code: str) -> str:
        """Hash backup code for secure storage"""
        # Remove hyphens and standardize
        code = code.replace("-", "").upper()
        # Use SHA256 for backup codes (they're single-use)
        return hashlib.sha256(code.encode()).hexdigest()
    
    def verify_backup_code(self, provided_code: str, hashed_codes: List[str]) -> bool:
        """Verify a backup code against list of hashed codes"""
        # Standardize provided code
        provided_code = provided_code.replace("-", "").upper()
        # Hash and check
        hashed = self.hash_backup_code(provided_code)
        return hashed in hashed_codes
    
    def clear_verified_state(self, user_id: str):
        """Clear any stored MFA state for user"""
        self.verify_attempts.pop(user_id, None)
        self.pending_mfa.pop(user_id, None)

# Global MFA manager
mfa_manager = MFAManager()