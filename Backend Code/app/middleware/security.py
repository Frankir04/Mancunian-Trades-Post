from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.middleware.trustedhost import TrustedHostMiddleware
from fastapi.middleware.httpsredirect import HTTPSRedirectMiddleware
from starlette.middleware.sessions import SessionMiddleware
from starlette.middleware import Middleware
from starlette.responses import Response
from typing import Callable
import os

class SecurityHeadersMiddleware:
    def __init__(
        self,
        app: FastAPI,
        csp_policy: str = None,
        hsts_max_age: int = 31536000,
    ):
        self.app = app
        self.csp_policy = csp_policy or self._default_csp_policy()
        self.hsts_max_age = hsts_max_age

    async def __call__(self, scope, receive, send):
        if scope["type"] != "http":
            return await self.app(scope, receive, send)

        async def send_wrapper(message):
            if message["type"] == "http.response.start":
                headers = message.get("headers", [])
                headers = self._add_security_headers(headers)
                message["headers"] = headers
            await send(message)

        return await self.app(scope, receive, send_wrapper)

    def _default_csp_policy(self) -> str:
        return "; ".join([
            "default-src 'self'",
            "img-src 'self' data: https:",
            "script-src 'self' 'unsafe-inline' 'unsafe-eval'",
            "style-src 'self' 'unsafe-inline'",
            "font-src 'self' data:",
            "frame-ancestors 'none'",
            "base-uri 'self'",
            "form-action 'self'",
        ])

    def _add_security_headers(self, headers: list) -> list:
        security_headers = [
            (b"X-Content-Type-Options", b"nosniff"),
            (b"X-Frame-Options", b"DENY"),
            (b"X-XSS-Protection", b"1; mode=block"),
            (b"Referrer-Policy", b"strict-origin-when-cross-origin"),
            (b"Content-Security-Policy", self.csp_policy.encode()),
            (b"Strict-Transport-Security", f"max-age={self.hsts_max_age}; includeSubDomains".encode()),
            (b"Permissions-Policy", b"camera=(), microphone=(), geolocation=()"),
            (b"X-Permitted-Cross-Domain-Policies", b"none"),
            (b"Cross-Origin-Embedder-Policy", b"require-corp"),
            (b"Cross-Origin-Opener-Policy", b"same-origin"),
            (b"Cross-Origin-Resource-Policy", b"same-origin"),
        ]
        return headers + security_headers

def setup_security_middleware(app: FastAPI) -> None:
    """Configure all security middleware for the application"""
    
    # Add security headers
    app.add_middleware(
        SecurityHeadersMiddleware,
        csp_policy=None,  # Use default policy
        hsts_max_age=31536000  # 1 year
    )

    # Configure CORS
    app.add_middleware(
        CORSMiddleware,
        allow_origins=[
            "http://localhost:3000",
            "https://mancuniantrades.com",
            "https://www.mancuniantrades.com"
        ],
        allow_credentials=True,
        allow_methods=["GET", "POST", "PUT", "DELETE", "OPTIONS", "PATCH"],
        allow_headers=[
            "Accept",
            "Authorization",
            "Content-Type",
            "X-Request-ID",
            "X-API-Key"
        ],
        expose_headers=["X-Request-ID", "X-Process-Time"]
    )

    # Trusted hosts
    app.add_middleware(
        TrustedHostMiddleware,
        allowed_hosts=[
            "localhost",
            "mancuniantrades.com",
            "*.mancuniantrades.com"
        ]
    )

    # Force HTTPS in production
    if os.getenv("ENVIRONMENT") == "production":
        app.add_middleware(HTTPSRedirectMiddleware)

    # Session middleware (if needed)
    app.add_middleware(
        SessionMiddleware,
        secret_key=os.getenv("SESSION_SECRET", "your-secret-key"),
        max_age=1800  # 30 minutes
    )