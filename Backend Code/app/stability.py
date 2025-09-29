"""
Enhanced Error Handling and Stability Module
Implements comprehensive error handling, circuit breakers, and crash prevention
"""

import asyncio
import logging
import traceback
import time
from typing import Dict, Any, Optional, Callable
from datetime import datetime, timedelta
from enum import Enum
from contextlib import asynccontextmanager
from fastapi import HTTPException, Request, Response
from fastapi.responses import JSONResponse
import json

logger = logging.getLogger(__name__)

class CircuitBreakerState(Enum):
    """Circuit breaker states"""
    CLOSED = "closed"
    OPEN = "open" 
    HALF_OPEN = "half_open"

class CircuitBreaker:
    """Circuit breaker implementation for preventing cascading failures"""
    
    def __init__(self, 
                 failure_threshold: int = 5,
                 recovery_timeout: int = 60,
                 expected_exception: type = Exception):
        self.failure_threshold = failure_threshold
        self.recovery_timeout = recovery_timeout
        self.expected_exception = expected_exception
        
        self.failure_count = 0
        self.last_failure_time = None
        self.state = CircuitBreakerState.CLOSED

    async def __call__(self, func: Callable):
        """Execute function with circuit breaker protection"""
        if self.state == CircuitBreakerState.OPEN:
            if self._should_attempt_reset():
                self.state = CircuitBreakerState.HALF_OPEN
            else:
                raise HTTPException(
                    status_code=503,
                    detail="Service temporarily unavailable"
                )
        
        try:
            result = await func() if asyncio.iscoroutinefunction(func) else func()
            self._on_success()
            return result
            
        except self.expected_exception as e:
            self._on_failure()
            raise e

    def _should_attempt_reset(self) -> bool:
        """Check if circuit breaker should attempt to reset"""
        return (time.time() - self.last_failure_time) >= self.recovery_timeout

    def _on_success(self):
        """Handle successful execution"""
        self.failure_count = 0
        self.state = CircuitBreakerState.CLOSED

    def _on_failure(self):
        """Handle failed execution"""
        self.failure_count += 1
        self.last_failure_time = time.time()
        
        if self.failure_count >= self.failure_threshold:
            self.state = CircuitBreakerState.OPEN
            logger.warning(f"Circuit breaker opened after {self.failure_count} failures")

class RetryManager:
    """Manages retry logic with exponential backoff"""
    
    def __init__(self, max_retries: int = 3, base_delay: float = 1.0):
        self.max_retries = max_retries
        self.base_delay = base_delay

    async def execute_with_retry(self, func: Callable, *args, **kwargs):
        """Execute function with retry logic"""
        last_exception = None
        
        for attempt in range(self.max_retries + 1):
            try:
                if asyncio.iscoroutinefunction(func):
                    return await func(*args, **kwargs)
                else:
                    return func(*args, **kwargs)
                    
            except Exception as e:
                last_exception = e
                
                if attempt < self.max_retries:
                    delay = self.base_delay * (2 ** attempt)  # Exponential backoff
                    logger.warning(f"Attempt {attempt + 1} failed, retrying in {delay}s: {str(e)}")
                    await asyncio.sleep(delay)
                else:
                    logger.error(f"All {self.max_retries + 1} attempts failed")
                    
        raise last_exception

class ErrorHandler:
    """Comprehensive error handling system"""
    
    def __init__(self):
        self.error_counts: Dict[str, int] = {}
        self.error_history: Dict[str, list] = {}
        self.circuit_breakers: Dict[str, CircuitBreaker] = {}

    def get_circuit_breaker(self, service_name: str) -> CircuitBreaker:
        """Get or create circuit breaker for service"""
        if service_name not in self.circuit_breakers:
            self.circuit_breakers[service_name] = CircuitBreaker()
        return self.circuit_breakers[service_name]

    def record_error(self, error_type: str, error_message: str):
        """Record error occurrence for monitoring"""
        self.error_counts[error_type] = self.error_counts.get(error_type, 0) + 1
        
        if error_type not in self.error_history:
            self.error_history[error_type] = []
        
        self.error_history[error_type].append({
            'timestamp': datetime.now().isoformat(),
            'message': error_message
        })
        
        # Keep only last 100 errors per type
        if len(self.error_history[error_type]) > 100:
            self.error_history[error_type] = self.error_history[error_type][-100:]

    def create_error_response(self, 
                            status_code: int, 
                            error_type: str, 
                            message: str, 
                            details: Optional[Dict] = None,
                            request_id: Optional[str] = None) -> JSONResponse:
        """Create standardized error response"""
        
        self.record_error(error_type, message)
        
        error_data = {
            "error": {
                "type": error_type,
                "message": message,
                "status_code": status_code,
                "timestamp": datetime.now().isoformat(),
            }
        }
        
        if details:
            error_data["error"]["details"] = details
            
        if request_id:
            error_data["request_id"] = request_id
            
        return JSONResponse(
            status_code=status_code,
            content=error_data,
            headers={
                "X-Error-Type": error_type,
                "X-Request-ID": request_id or "unknown"
            }
        )

    async def handle_database_error(self, error: Exception, operation: str) -> JSONResponse:
        """Handle database-related errors"""
        logger.error(f"Database error in {operation}: {str(error)}")
        
        if "connection" in str(error).lower():
            return self.create_error_response(
                503,
                "DatabaseConnectionError",
                "Database temporarily unavailable"
            )
        elif "timeout" in str(error).lower():
            return self.create_error_response(
                408,
                "DatabaseTimeoutError", 
                "Database operation timed out"
            )
        else:
            return self.create_error_response(
                500,
                "DatabaseError",
                "Database operation failed"
            )

    async def handle_validation_error(self, error: Exception, field: str = None) -> JSONResponse:
        """Handle input validation errors"""
        details = {"field": field} if field else None
        
        return self.create_error_response(
            400,
            "ValidationError",
            "Invalid input data",
            details
        )

    async def handle_authentication_error(self, error: Exception) -> JSONResponse:
        """Handle authentication errors"""
        return self.create_error_response(
            401,
            "AuthenticationError", 
            "Authentication required"
        )

    async def handle_authorization_error(self, error: Exception) -> JSONResponse:
        """Handle authorization errors"""
        return self.create_error_response(
            403,
            "AuthorizationError",
            "Insufficient permissions"
        )

    async def handle_rate_limit_error(self, error: Exception) -> JSONResponse:
        """Handle rate limiting errors"""
        return self.create_error_response(
            429,
            "RateLimitError",
            "Rate limit exceeded"
        )

# Global instances
error_handler = ErrorHandler()
retry_manager = RetryManager()

class StabilityMiddleware:
    """Middleware for application stability and error handling"""
    
    def __init__(self):
        self.error_handler = error_handler
        self.request_timeout = 30  # seconds
        
    async def __call__(self, request: Request, call_next):
        """Process request with stability checks"""
        request_id = f"req_{int(time.time() * 1000000)}"
        start_time = time.time()
        
        try:
            # Set request timeout
            response = await asyncio.wait_for(
                call_next(request),
                timeout=self.request_timeout
            )
            
            return response
            
        except asyncio.TimeoutError:
            logger.warning(f"Request timeout: {request.url.path}")
            return self.error_handler.create_error_response(
                408,
                "RequestTimeoutError",
                "Request timed out",
                request_id=request_id
            )
            
        except HTTPException as e:
            # Let HTTPException pass through
            raise e
            
        except Exception as e:
            # Handle unexpected errors
            logger.error(f"Unexpected error in request {request_id}: {str(e)}")
            logger.error(traceback.format_exc())
            
            return self.error_handler.create_error_response(
                500,
                "InternalServerError", 
                "An unexpected error occurred",
                {"traceback": traceback.format_exc()[-500:]},  # Last 500 chars
                request_id
            )

# Graceful degradation utilities
class ServiceHealthChecker:
    """Monitor service health and enable graceful degradation"""
    
    def __init__(self):
        self.service_status: Dict[str, bool] = {}
        self.last_check: Dict[str, datetime] = {}
        self.check_interval = timedelta(minutes=1)

    async def check_service_health(self, service_name: str) -> bool:
        """Check if service is healthy"""
        now = datetime.now()
        
        # Check if we need to refresh status
        if (service_name not in self.last_check or 
            now - self.last_check[service_name] > self.check_interval):
            
            try:
                # Implement actual health checks here
                # For now, simulate health check
                await asyncio.sleep(0.1)
                self.service_status[service_name] = True
                self.last_check[service_name] = now
                
            except Exception as e:
                logger.warning(f"Health check failed for {service_name}: {str(e)}")
                self.service_status[service_name] = False
                self.last_check[service_name] = now
        
        return self.service_status.get(service_name, False)

    async def get_degraded_response(self, service_name: str) -> Dict[str, Any]:
        """Get degraded response when service is unavailable"""
        return {
            "status": "degraded",
            "message": f"{service_name} temporarily unavailable",
            "fallback": True,
            "timestamp": datetime.now().isoformat()
        }

# Global health checker
health_checker = ServiceHealthChecker()

# Utility functions for error handling
def safe_json_loads(json_str: str, default: Any = None) -> Any:
    """Safely parse JSON with fallback"""
    try:
        return json.loads(json_str)
    except (json.JSONDecodeError, TypeError):
        logger.warning(f"Failed to parse JSON: {json_str[:100]}...")
        return default

def safe_dict_access(data: Dict, key: str, default: Any = None) -> Any:
    """Safely access dictionary with fallback"""
    try:
        return data.get(key, default) if isinstance(data, dict) else default
    except (KeyError, TypeError, AttributeError):
        return default

@asynccontextmanager
async def error_context(operation_name: str):
    """Context manager for error handling"""
    try:
        logger.info(f"Starting operation: {operation_name}")
        yield
        logger.info(f"Completed operation: {operation_name}")
    except Exception as e:
        logger.error(f"Operation {operation_name} failed: {str(e)}")
        error_handler.record_error(operation_name, str(e))
        raise

# Decorators for error handling
def handle_errors(error_type: str = "GeneralError"):
    """Decorator for automatic error handling"""
    def decorator(func):
        async def wrapper(*args, **kwargs):
            try:
                return await func(*args, **kwargs) if asyncio.iscoroutinefunction(func) else func(*args, **kwargs)
            except Exception as e:
                logger.error(f"Error in {func.__name__}: {str(e)}")
                error_handler.record_error(error_type, str(e))
                raise HTTPException(
                    status_code=500,
                    detail=f"Operation failed: {error_type}"
                )
        return wrapper
    return decorator