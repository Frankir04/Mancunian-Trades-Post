"""
Authentication schemas for request/response models
"""
from pydantic import BaseModel, EmailStr, constr
from typing import Optional
from ..models.user import UserRole

class UserBase(BaseModel):
    email: EmailStr
    username: str
    full_name: str
    role: Optional[UserRole] = UserRole.HOMEOWNER

class UserCreate(UserBase):
    password: str
    confirm_password: str

    class Config:
        json_schema_extra = {
            "example": {
                "email": "john@example.com",
                "username": "johndoe",
                "password": "StrongPass123!",
                "confirm_password": "StrongPass123!",
                "full_name": "John Doe",
                "role": "homeowner"
            }
        }

class UserLogin(BaseModel):
    email: EmailStr
    password: str

    class Config:
        json_schema_extra = {
            "example": {
                "email": "john@example.com",
                "password": "StrongPass123!"
            }
        }

class Token(BaseModel):
    access_token: str
    token_type: str
    expires_in: int

class TokenData(BaseModel):
    email: Optional[str] = None
    role: Optional[UserRole] = None

class UserResponse(UserBase):
    id: int
    is_active: bool
    is_verified: bool

    class Config:
        from_attributes = True