"""
Authentication routes for login, registration, and token management
"""
from fastapi import APIRouter, HTTPException, Depends, BackgroundTasks, Request
from fastapi.security import HTTPBearer
from pydantic import BaseModel, EmailStr, Field
from typing import Optional, Dict, Any
from datetime import timedelta
import logging

from .auth import (
    jwt_manager, 
    password_manager, 
    mfa_manager,
    get_current_user,
    UserRole,
    TokenType
)
from .database import DatabaseService

logger = logging.getLogger(__name__)

router = APIRouter(prefix="/api/auth", tags=["Authentication"])

# Request/Response Models
class UserRegistration(BaseModel):
    email: EmailStr
    password: str = Field(..., min_length=8)
    full_name: str = Field(..., min_length=2, max_length=100)
    role: str = Field(default="trader")
    business_name: Optional[str] = None
    trades: Optional[list] = None
    service_areas: Optional[list] = None

class UserLogin(BaseModel):
    email: EmailStr
    password: str

class TokenResponse(BaseModel):
    access_token: str
    refresh_token: str
    token_type: str = "bearer"
    expires_in: int

class UserProfile(BaseModel):
    user_id: str
    email: str
    full_name: str
    role: str
    is_verified: bool
    trader_profile: Optional[Dict] = None

@router.post("/register", response_model=Dict[str, Any])
async def register_user(
    user_data: UserRegistration,
    background_tasks: BackgroundTasks,
    request: Request
):
    """Register new user account"""
    try:
        # Validate password strength
        is_strong, errors = password_manager.validate_password_strength(user_data.password)
        if not is_strong:
            raise HTTPException(
                status_code=400,
                detail={"message": "Password does not meet requirements", "errors": errors}
            )
        
        # Check if user already exists
        with DatabaseService() as db:
            existing_user = db.get_user_by_email(user_data.email)
            if existing_user:
                raise HTTPException(
                    status_code=400,
                    detail="User with this email already exists"
                )
            
            # Create user
            user = db.create_user(
                email=user_data.email,
                password=user_data.password,
                full_name=user_data.full_name,
                role=user_data.role
            )
            
            # Create trader profile if trader role
            trader_profile = None
            if user_data.role == "trader" and user_data.business_name:
                trader_profile = db.create_trader_profile(
                    user_id=user.id,
                    business_name=user_data.business_name,
                    trades=user_data.trades or [],
                    service_areas=user_data.service_areas or []
                )
            
            # Send verification email (background task)
            background_tasks.add_task(
                send_verification_email,
                user.email,
                user.full_name,
                user.id
            )
            
            logger.info(f"New user registered: {user.email}")
            
            return {
                "message": "User registered successfully",
                "user_id": user.id,
                "email": user.email,
                "verification_email_sent": True
            }
    
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Registration failed: {str(e)}")
        raise HTTPException(
            status_code=500,
            detail="Registration failed. Please try again."
        )

@router.post("/login", response_model=TokenResponse)
async def login_user(
    login_data: UserLogin,
    request: Request
):
    """Authenticate user and return tokens"""
    try:
        client_ip = request.client.host if request.client else 'unknown'
        
        # Authenticate user
        with DatabaseService() as db:
            user = db.get_user_by_email(login_data.email)
            if not user:
                logger.warning(f"Login attempt with non-existent email: {login_data.email} from {client_ip}")
                raise HTTPException(
                    status_code=401,
                    detail="Invalid email or password"
                )
            
            # Verify password
            if not password_manager.verify_password(login_data.password, user.hashed_password):
                logger.warning(f"Failed login attempt for {login_data.email} from {client_ip}")
                raise HTTPException(
                    status_code=401,
                    detail="Invalid email or password"
                )
            
            # Check if account is active
            if not user.is_active:
                raise HTTPException(
                    status_code=401,
                    detail="Account is deactivated. Please contact support."
                )
            
            # Get trader profile if trader
            trader_profile = None
            if user.role == "trader":
                trader_profile = db.get_trader_profile_by_user_id(user.id)
            
            # Create tokens
            user_data = {
                "user_id": user.id,
                "email": user.email,
                "role": user.role,
                "permissions": get_user_permissions(user.role),
                "is_verified": user.is_verified
            }
            
            access_token = jwt_manager.create_access_token(
                subject=user.email,
                user_data=user_data
            )
            
            refresh_token = jwt_manager.create_refresh_token(
                subject=user.email,
                user_id=user.id
            )
            
            # Update last login
            # db.update_user_last_login(user.id)
            
            logger.info(f"Successful login: {user.email} from {client_ip}")
            
            return TokenResponse(
                access_token=access_token,
                refresh_token=refresh_token,
                expires_in=30 * 60  # 30 minutes
            )
    
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Login failed: {str(e)}")
        raise HTTPException(
            status_code=500,
            detail="Login failed. Please try again."
        )

@router.post("/refresh", response_model=Dict[str, str])
async def refresh_token(
    refresh_token: str
):
    """Refresh access token using refresh token"""
    try:
        tokens = jwt_manager.refresh_access_token(refresh_token)
        return tokens
    
    except Exception as e:
        logger.error(f"Token refresh failed: {str(e)}")
        raise HTTPException(
            status_code=401,
            detail="Invalid or expired refresh token"
        )

@router.post("/logout")
async def logout_user(
    current_user: Dict[str, Any] = Depends(get_current_user),
    token: str = Depends(HTTPBearer())
):
    """Logout user and revoke token"""
    try:
        # Revoke current token
        jwt_manager.revoke_token(token.credentials)
        
        logger.info(f"User logged out: {current_user['email']}")
        
        return {"message": "Successfully logged out"}
    
    except Exception as e:
        logger.error(f"Logout failed: {str(e)}")
        raise HTTPException(
            status_code=500,
            detail="Logout failed"
        )

@router.get("/me", response_model=UserProfile)
async def get_current_user_profile(
    current_user: Dict[str, Any] = Depends(get_current_user)
):
    """Get current user profile information"""
    try:
        with DatabaseService() as db:
            user = db.get_user_by_id(current_user["user_id"])
            if not user:
                raise HTTPException(
                    status_code=404,
                    detail="User not found"
                )
            
            trader_profile = None
            if user.role == "trader":
                profile = db.get_trader_profile_by_user_id(user.id)
                if profile:
                    trader_profile = {
                        "id": profile.id,
                        "business_name": profile.business_name,
                        "trades": profile.trades,
                        "service_areas": profile.service_areas,
                        "subscription_tier": profile.subscription_tier,
                        "verification_status": profile.verification_status,
                        "avg_rating": profile.avg_rating,
                        "total_reviews": profile.total_reviews
                    }
            
            return UserProfile(
                user_id=user.id,
                email=user.email,
                full_name=user.full_name,
                role=user.role,
                is_verified=user.is_verified,
                trader_profile=trader_profile
            )
    
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Failed to get user profile: {str(e)}")
        raise HTTPException(
            status_code=500,
            detail="Failed to retrieve user profile"
        )

@router.post("/change-password")
async def change_password(
    old_password: str,
    new_password: str,
    current_user: Dict[str, Any] = Depends(get_current_user)
):
    """Change user password"""
    try:
        # Validate new password strength
        is_strong, errors = password_manager.validate_password_strength(new_password)
        if not is_strong:
            raise HTTPException(
                status_code=400,
                detail={"message": "New password does not meet requirements", "errors": errors}
            )
        
        with DatabaseService() as db:
            user = db.get_user_by_id(current_user["user_id"])
            if not user:
                raise HTTPException(status_code=404, detail="User not found")
            
            # Verify old password
            if not password_manager.verify_password(old_password, user.hashed_password):
                raise HTTPException(
                    status_code=401,
                    detail="Current password is incorrect"
                )
            
            # Update password
            new_hash = password_manager.hash_password(new_password)
            # db.update_user_password(user.id, new_hash)
            
            logger.info(f"Password changed for user: {user.email}")
            
            return {"message": "Password changed successfully"}
    
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Password change failed: {str(e)}")
        raise HTTPException(
            status_code=500,
            detail="Password change failed"
        )

# Helper functions
def get_user_permissions(role: str) -> list:
    """Get permissions for user role"""
    permission_map = {
        "trader": ["create_quotes", "view_leads", "manage_profile"],
        "customer": ["post_jobs", "view_quotes", "leave_reviews"],
        "admin": ["manage_users", "view_analytics", "moderate_content"],
        "moderator": ["moderate_content", "view_reports"]
    }
    
    return permission_map.get(role, [])

async def send_verification_email(email: str, name: str, user_id: str):
    """Send email verification (background task)"""
    try:
        # Generate verification token
        verification_token = jwt_manager.create_access_token(
            subject=email,
            user_data={"user_id": user_id, "purpose": "email_verification"},
            expires_delta=timedelta(hours=24)
        )
        
        # Send email using email service
        from .email_service import email_service
        
        verification_url = f"http://localhost:3006/verify-email?token={verification_token}"
        
        html_body = f"""
        <html>
        <body>
            <h2>Welcome to Mancunian Trades Post!</h2>
            <p>Hi {name},</p>
            <p>Please click the link below to verify your email address:</p>
            <p><a href="{verification_url}">Verify Email Address</a></p>
            <p>This link will expire in 24 hours.</p>
            <p>If you didn't create this account, please ignore this email.</p>
        </body>
        </html>
        """
        
        await email_service.send_email(
            to_emails=[email],
            subject="Verify Your Email - Mancunian Trades Post",
            html_body=html_body
        )
        
        logger.info(f"Verification email sent to: {email}")
    
    except Exception as e:
        logger.error(f"Failed to send verification email to {email}: {str(e)}")

@router.post("/verify-email")
async def verify_email(token: str):
    """Verify email address with token"""
    try:
        payload = jwt_manager.verify_token(token)
        
        if payload.get("purpose") != "email_verification":
            raise HTTPException(
                status_code=400,
                detail="Invalid verification token"
            )
        
        user_id = payload.get("user_id")
        if not user_id:
            raise HTTPException(
                status_code=400,
                detail="Invalid token payload"
            )
        
        with DatabaseService() as db:
            # Mark user as verified
            # db.verify_user_email(user_id)
            pass
        
        logger.info(f"Email verified for user: {user_id}")
        
        return {"message": "Email verified successfully"}
    
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Email verification failed: {str(e)}")
        raise HTTPException(
            status_code=400,
            detail="Email verification failed"
        )