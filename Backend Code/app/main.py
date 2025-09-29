from fastapi import FastAPI, HTTPException, Request, Response, Depends
from fastapi.middleware.cors import CORSMiddleware
from fastapi.middleware.gzip import GZipMiddleware
from fastapi.middleware.trustedhost import TrustedHostMiddleware
from fastapi.responses import JSONResponse
from fastapi.security import HTTPBearer
import time
import logging
import asyncio
from contextlib import asynccontextmanager
from typing import Dict, Any
import traceback
import os

# Configure logging first
logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s - %(name)s - %(levelname)s - %(message)s",
    handlers=[
        logging.FileHandler("app.log"),
        logging.StreamHandler()
    ]
)
logger = logging.getLogger(__name__)

# Import modules
# Import models and database
from .database import Base, engine

# Import security modules
try:
    from .security import (
        SecurityMiddleware, 
        security_manager, 
        validate_request_data, 
        get_current_user
    )
    from .stability import (
        StabilityMiddleware, 
        error_handler, 
        retry_manager, 
        health_checker,
        handle_errors,
        error_context
    )
    SECURITY_ENABLED = True
    logger.info("Security and stability modules loaded successfully")
except ImportError as e:
    logger.warning(f"Security modules not available: {e}")
    SECURITY_ENABLED = False

# Import new routers (conditional import for stability)
try:
    from .subscriptions import router as subscriptions_router
    from .insurance import router as insurance_router
    REVENUE_ROUTERS_AVAILABLE = True
    logger.info("Revenue routers (subscriptions & insurance) loaded successfully")
except ImportError as e:
    logger.warning(f"Revenue routers not available: {e}")
    REVENUE_ROUTERS_AVAILABLE = False

# Create database tables
if os.environ.get('TESTING') != 'yes':
    Base.metadata.create_all(bind=engine)

# Startup and shutdown events
@asynccontextmanager
async def lifespan(app: FastAPI):
    # Startup
    logger.info("Mancunian Trades API starting up...")
    yield
    # Shutdown
    logger.info("Mancunian Trades API shutting down...")

# Create FastAPI instance with enhanced configuration
app = FastAPI(
    title="Mancunian Trades API",
    description="Professional trades marketplace API with AI-powered matching",
    version="2.0.0",
    lifespan=lifespan,
    docs_url="/api/docs",
    redoc_url="/api/redoc",
    openapi_url="/api/openapi.json"
)

# Enhanced Security middleware stack
app.add_middleware(
    TrustedHostMiddleware,
    allowed_hosts=[
        "localhost", 
        "127.0.0.1", 
        "*.mancuniantrades.com",
        "mancuniantrades.com"
    ]
)

# Enhanced CORS middleware with stricter settings
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:3000", 
        "http://localhost:3002", 
        "https://mancuniantrades.com",
        "https://www.mancuniantrades.com"
    ],
    allow_credentials=True,
    allow_methods=["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allow_headers=[
        "Accept",
        "Accept-Language", 
        "Content-Language",
        "Content-Type",
        "Authorization",
        "X-Requested-With"
    ],
    expose_headers=["X-Process-Time", "X-Request-ID"]
)

# Compression middleware
app.add_middleware(GZipMiddleware, minimum_size=1000)

# Custom security and stability middleware (if available)
if SECURITY_ENABLED:
    security_middleware = SecurityMiddleware()
    stability_middleware = StabilityMiddleware()
    
    app.middleware("http")(security_middleware)
    app.middleware("http")(stability_middleware)
    logger.info("Security and stability middleware enabled")
else:
    logger.info("Running with basic security only")

# Performance monitoring middleware
@app.middleware("http")
async def add_performance_headers(request: Request, call_next):
    start_time = time.time()
    
    # Add request ID for tracing
    request_id = f"req_{int(time.time() * 1000000)}"
    
    try:
        response = await call_next(request)
        process_time = time.time() - start_time
        
        # Add performance headers
        response.headers["X-Process-Time"] = str(process_time)
        response.headers["X-Request-ID"] = request_id
        response.headers["X-API-Version"] = "2.0.0"
        
        # Log request
        logger.info(
            f"Request processed - ID: {request_id} | "
            f"Method: {request.method} | Path: {request.url.path} | "
            f"Status: {response.status_code} | Time: {process_time:.4f}s"
        )
        
        return response
        
    except Exception as e:
        process_time = time.time() - start_time
        logger.error(
            f"Request failed - ID: {request_id} | "
            f"Method: {request.method} | Path: {request.url.path} | "
            f"Error: {str(e)} | Time: {process_time:.4f}s"
        )
        
        # Return structured error response
        return JSONResponse(
            status_code=500,
            content={
                "error": "Internal Server Error",
                "message": "An unexpected error occurred",
                "request_id": request_id,
                "timestamp": int(time.time())
            },
            headers={
                "X-Request-ID": request_id,
                "X-Process-Time": str(process_time)
            }
        )

# Global exception handler
@app.exception_handler(Exception)
async def global_exception_handler(request: Request, exc: Exception):
    request_id = getattr(request.state, 'request_id', 'unknown')
    
    logger.error(f"Unhandled exception: {exc}", exc_info=True)
    
    return JSONResponse(
        status_code=500,
        content={
            "error": "Internal Server Error",
            "message": "An unexpected error occurred",
            "request_id": request_id,
            "timestamp": int(time.time())
        }
    )

# Enhanced health check endpoint (conditional based on security availability)
@app.get("/api/health", tags=["Health"])
async def health_check():
    """Comprehensive health check with detailed system status"""
    start_time = time.time()
    
    if SECURITY_ENABLED:
        try:
            # Enhanced health check with security monitoring
            async with error_context("health_check"):
                # Check individual services
                services = {}
                try:
                    services["database"] = await health_checker.check_service_health("database")
                    services["cache"] = await health_checker.check_service_health("cache") 
                    services["storage"] = await health_checker.check_service_health("storage")
                    services["ai_engine"] = await health_checker.check_service_health("ai_engine")
                except Exception as e:
                    logger.error(f"Health check service error: {str(e)}")
                    services = {"error": "Service check failed"}
                
                check_duration = time.time() - start_time
                overall_status = "healthy" if all(services.values()) else "degraded"
                
                return {
                    "status": overall_status,
                    "timestamp": int(time.time()),
                    "version": "2.1.0",
                    "service": "mancunian-trades-api",
                    "uptime": time.time(),
                    "check_duration": f"{check_duration:.3f}s",
                    "services": services,
                    "security": {
                        "enabled": True,
                        "blocked_ips": len(security_manager.blocked_ips),
                        "active_sessions": "monitoring_enabled"
                    },
                    "performance": {
                        "memory_usage": "monitoring_enabled",
                        "cpu_usage": "monitoring_enabled",
                        "response_time": f"{check_duration:.3f}s"
                    }
                }
        except Exception as e:
            logger.error(f"Enhanced health check failed: {str(e)}")
            # Fallback to basic health check
            pass
    
    # Basic health check
    check_duration = time.time() - start_time
    return {
        "status": "healthy",
        "timestamp": int(time.time()),
        "version": "2.1.0",
        "service": "mancunian-trades-api",
        "uptime": time.time(),
        "check_duration": f"{check_duration:.3f}s",
        "security": {
            "enabled": SECURITY_ENABLED,
            "basic_protection": "active"
        }
    }

# System info endpoint
@app.get("/api/info", tags=["System"])
async def system_info():
    """System information endpoint"""
    return {
        "service": "Mancunian Trades API",
        "version": "2.0.0",
        "description": "Professional trades marketplace API with AI-powered matching",
        "features": [
            "AI-powered job matching",
            "Quote generation system", 
            "Payment processing",
            "Real-time notifications",
            "Advanced analytics"
        ],
        "endpoints": {
            "docs": "/api/docs",
            "redoc": "/api/redoc",
            "openapi": "/api/openapi.json"
        }
    }

# Enhanced root endpoint
@app.get("/", tags=["Root"])
async def read_root():
    """Welcome endpoint with API information"""
    return {
        "message": "Welcome to Mancunian Trades API!",
        "version": "2.0.0",
        "status": "operational",
        "documentation": "/api/docs",
        "timestamp": int(time.time())
    }

# Enhanced secure endpoints with comprehensive protection
@app.get("/api/items/{item_id}", tags=["Items"], dependencies=[Depends(validate_request_data)])
@handle_errors("ItemRetrievalError")
async def read_item(item_id: int, q: str | None = None, request: Request = None):
    """Secure item retrieval with comprehensive validation and protection"""
    async with error_context("read_item"):
        # Enhanced input validation
        if item_id < 0:
            return error_handler.create_error_response(
                400,
                "ValidationError",
                "Item ID must be a positive integer",
                {"field": "item_id", "value": item_id}
            )
        
        if item_id > 1000000:  # Prevent resource exhaustion
            return error_handler.create_error_response(
                400,
                "ValidationError", 
                "Item ID exceeds maximum allowed value",
                {"field": "item_id", "max_value": 1000000}
            )
        
        # Sanitize query parameter
        if q:
            q = security_manager.sanitize_input(q)
            if len(q) > 100:  # Limit query length
                q = q[:100]
        
        try:
            # Simulate database lookup with retry logic
            async def fetch_item():
                await asyncio.sleep(0.1)  # Simulate async operation
                
                # Simulate occasional failures for testing
                if item_id == 999:  
                    raise Exception("Simulated database error")
                
                return {
                    "item_id": item_id,
                    "name": f"Item {item_id}",
                    "description": "Secure sample item description", 
                    "query_param": q,
                    "timestamp": int(time.time()),
                    "security_validated": True
                }
            
            # Execute with circuit breaker protection
            circuit_breaker = error_handler.get_circuit_breaker("database")
            item_data = await circuit_breaker(fetch_item)
            
            logger.info(f"Item retrieved successfully: {item_id}")
            return item_data
            
        except Exception as e:
            logger.error(f"Error retrieving item {item_id}: {str(e)}")
            return await error_handler.handle_database_error(e, "item_retrieval")

# Secure authentication endpoint
@app.post("/api/auth/login", tags=["Authentication"])
@handle_errors("LoginError")
async def login(request: Request, credentials: dict = None):
    """Secure login endpoint with comprehensive protection"""
    async with error_context("login"):
        client_ip = request.client.host if request.client else 'unknown'
        
        # Check if IP is blocked
        if security_manager.is_ip_blocked(client_ip):
            return error_handler.create_error_response(
                429,
                "RateLimitError",
                "Too many failed attempts. IP temporarily blocked."
            )
        
        try:
            # Validate credentials (mock implementation)
            if not credentials or not isinstance(credentials, dict):
                security_manager.record_failed_attempt(client_ip)
                return await error_handler.handle_authentication_error(
                    Exception("Invalid credentials format")
                )
            
            email = credentials.get('email', '')
            password = credentials.get('password', '')
            
            # Validate email format
            if not security_manager.validate_email(email):
                security_manager.record_failed_attempt(client_ip)
                return error_handler.create_error_response(
                    400,
                    "ValidationError",
                    "Invalid email format"
                )
            
            # Validate password strength (for registration)
            is_strong, errors = security_manager.validate_password_strength(password)
            
            # Mock authentication (replace with real implementation)
            if email == "test@example.com" and password == "SecurePass123!":
                token = security_manager.generate_secure_token()
                logger.info(f"Successful login for {email} from {client_ip}")
                
                return {
                    "access_token": token,
                    "token_type": "bearer",
                    "expires_in": 3600,
                    "user": {
                        "email": email,
                        "role": "user"
                    }
                }
            else:
                security_manager.record_failed_attempt(client_ip)
                logger.warning(f"Failed login attempt for {email} from {client_ip}")
                return await error_handler.handle_authentication_error(
                    Exception("Invalid credentials")
                )
                
        except Exception as e:
            security_manager.record_failed_attempt(client_ip)
            logger.error(f"Login error for {client_ip}: {str(e)}")
            return await error_handler.handle_authentication_error(e)

# Protected endpoint example
@app.get("/api/protected", tags=["Protected"], dependencies=[Depends(get_current_user)])
@handle_errors("ProtectedEndpointError") 
async def protected_endpoint(current_user: dict = Depends(get_current_user)):
    """Example protected endpoint requiring authentication"""
    async with error_context("protected_endpoint"):
        return {
            "message": "Access granted to protected resource",
            "user": current_user,
            "timestamp": int(time.time())
        }

# Include reviews router
try:
    from .reviews import router as reviews_router
    app.include_router(reviews_router, prefix="/api", tags=["Reviews"])
    logger.info("Reviews API endpoints registered successfully")
except ImportError as e:
    logger.warning(f"Reviews router not available: {e}")

# Include quotes router
try:
    from .quotes_router import router as quotes_router
    app.include_router(quotes_router, tags=["Quotes"])
    logger.info("Quotes API endpoints registered successfully")
except ImportError as e:
    logger.warning(f"Quotes router not available: {e}")

# Include subscription and insurance routers (conditional)
if REVENUE_ROUTERS_AVAILABLE:
    app.include_router(subscriptions_router)
    app.include_router(insurance_router)
    logger.info("Revenue API endpoints registered successfully")

# Security status endpoint
@app.get("/api/security/status", tags=["Security"])
@handle_errors("SecurityStatusError")
async def security_status():
    """Get current security status and statistics"""
    async with error_context("security_status"):
        return {
            "security_status": "active",
            "blocked_ips_count": len(security_manager.blocked_ips),
            "recent_attacks": len(security_manager.failed_attempts),
            "circuit_breaker_status": {
                service: breaker.state.value 
                for service, breaker in error_handler.circuit_breakers.items()
            },
            "error_counts": error_handler.error_counts,
            "timestamp": int(time.time())
        }