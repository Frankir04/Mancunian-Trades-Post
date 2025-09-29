"""
Production Deployment Security Configuration
Security hardening for production deployment
"""

import os
from typing import Dict, List

# Security Headers for Production
PRODUCTION_SECURITY_HEADERS = {
    "X-Content-Type-Options": "nosniff",
    "X-Frame-Options": "DENY",
    "X-XSS-Protection": "1; mode=block", 
    "Strict-Transport-Security": "max-age=63072000; includeSubDomains; preload",
    "Content-Security-Policy": (
        "default-src 'self'; "
        "script-src 'self' 'sha256-*' 'nonce-*'; "
        "style-src 'self' 'unsafe-inline'; "
        "img-src 'self' data: https:; "
        "font-src 'self' data:; "
        "connect-src 'self' https: wss:; "
        "frame-ancestors 'none'; "
        "base-uri 'self'; "
        "form-action 'self';"
    ),
    "Referrer-Policy": "strict-origin-when-cross-origin",
    "Permissions-Policy": (
        "geolocation=(), microphone=(), camera=(), "
        "payment=(), usb=(), magnetometer=(), gyroscope=(), "
        "accelerometer=(), ambient-light-sensor=()"
    ),
    "Cross-Origin-Embedder-Policy": "require-corp",
    "Cross-Origin-Opener-Policy": "same-origin",
    "Cross-Origin-Resource-Policy": "same-site"
}

# HTTPS Enforcement Configuration
HTTPS_CONFIG = {
    "force_https": True,
    "hsts_max_age": 63072000,  # 2 years
    "hsts_include_subdomains": True,
    "hsts_preload": True
}

# Database Security Configuration
DATABASE_SECURITY = {
    "ssl_mode": "require",
    "ssl_cert_path": "/path/to/client-cert.pem",
    "ssl_key_path": "/path/to/client-key.pem", 
    "ssl_ca_path": "/path/to/ca-cert.pem",
    "connection_timeout": 30,
    "max_connections": 20,
    "enable_query_logging": False,  # For performance
    "log_slow_queries": True,
    "slow_query_threshold": 1.0  # seconds
}

# File System Security
FILE_SECURITY = {
    "upload_path": "/secure/uploads",
    "temp_path": "/secure/temp",
    "max_file_size": 5 * 1024 * 1024,  # 5MB
    "allowed_extensions": [".jpg", ".jpeg", ".png", ".gif", ".pdf", ".doc", ".docx"],
    "virus_scan_enabled": True,
    "quarantine_path": "/secure/quarantine"
}

# Network Security
NETWORK_SECURITY = {
    "allowed_ips": [],  # Empty = allow all, populate for IP restriction
    "blocked_ips": [],  # Specific IPs to block
    "rate_limit_per_ip": 1000,  # requests per hour
    "ddos_protection": True,
    "geo_blocking": False,
    "blocked_countries": []  # ISO country codes
}

# API Security Configuration
API_SECURITY = {
    "api_key_required": False,  # Set to True for API key authentication
    "cors_max_age": 86400,  # 24 hours
    "max_request_size": 10 * 1024 * 1024,  # 10MB
    "request_timeout": 30,  # seconds
    "enable_swagger": False,  # Disable in production
    "enable_redoc": False,    # Disable in production
    "version_in_url": True    # /api/v1/
}

# Session Security
SESSION_SECURITY = {
    "session_timeout": 1800,  # 30 minutes
    "secure_cookies": True,
    "httponly_cookies": True,
    "samesite_policy": "Strict",
    "session_regeneration": True,
    "max_sessions_per_user": 5
}

# Logging and Monitoring
SECURITY_LOGGING = {
    "log_level": "INFO",
    "log_format": "json",
    "log_file": "/var/log/mancunian-trades/security.log",
    "max_log_size": 100 * 1024 * 1024,  # 100MB
    "log_retention_days": 90,
    "sensitive_data_filtering": True,
    "real_time_alerts": True
}

# Backup and Recovery
BACKUP_SECURITY = {
    "encryption_enabled": True,
    "backup_retention_days": 30,
    "offsite_backup": True,
    "backup_verification": True,
    "disaster_recovery_plan": True
}

def get_production_config() -> Dict:
    """Get production security configuration"""
    return {
        "security_headers": PRODUCTION_SECURITY_HEADERS,
        "https": HTTPS_CONFIG,
        "database": DATABASE_SECURITY,
        "files": FILE_SECURITY,
        "network": NETWORK_SECURITY,
        "api": API_SECURITY,
        "session": SESSION_SECURITY,
        "logging": SECURITY_LOGGING,
        "backup": BACKUP_SECURITY
    }

def validate_production_environment() -> List[str]:
    """Validate that production environment is properly configured"""
    issues = []
    
    # Check environment variables
    required_env_vars = [
        "JWT_SECRET_KEY",
        "DATABASE_URL",
        "REDIS_URL"
    ]
    
    for var in required_env_vars:
        if not os.getenv(var):
            issues.append(f"Missing required environment variable: {var}")
    
    # Check JWT secret strength
    jwt_secret = os.getenv("JWT_SECRET_KEY", "")
    if len(jwt_secret) < 32:
        issues.append("JWT_SECRET_KEY should be at least 32 characters long")
    
    # Check debug mode
    if os.getenv("DEBUG", "").lower() == "true":
        issues.append("DEBUG mode should be disabled in production")
    
    # Check HTTPS enforcement
    if not os.getenv("FORCE_HTTPS", "").lower() == "true":
        issues.append("HTTPS enforcement should be enabled in production")
    
    return issues

# Docker Security Configuration
DOCKER_SECURITY = {
    "run_as_non_root": True,
    "user_id": 1000,
    "group_id": 1000,
    "read_only_filesystem": True,
    "no_new_privileges": True,
    "drop_capabilities": ["ALL"],
    "add_capabilities": [],  # Only add if absolutely necessary
    "security_opt": ["no-new-privileges:true"],
    "tmpfs": ["/tmp", "/var/tmp"],
    "resource_limits": {
        "memory": "512m",
        "cpu": "0.5",
        "pids": 100
    }
}

# Kubernetes Security Configuration  
KUBERNETES_SECURITY = {
    "pod_security_standards": "restricted",
    "network_policy_enabled": True,
    "rbac_enabled": True,
    "service_account": "mancunian-trades-api",
    "security_context": {
        "runAsNonRoot": True,
        "runAsUser": 1000,
        "runAsGroup": 1000,
        "readOnlyRootFilesystem": True,
        "allowPrivilegeEscalation": False
    },
    "resource_quotas": {
        "requests.memory": "256Mi",
        "requests.cpu": "250m",
        "limits.memory": "512Mi", 
        "limits.cpu": "500m"
    }
}

# Security Scanning Configuration
SECURITY_SCANNING = {
    "dependency_check": True,
    "static_analysis": True,
    "dynamic_analysis": True,
    "container_scanning": True,
    "secret_scanning": True,
    "license_scanning": True,
    "vulnerability_threshold": "medium",
    "scan_schedule": "daily"
}

def get_deployment_checklist() -> List[str]:
    """Security checklist for production deployment"""
    return [
        "✓ Change all default passwords and secrets",
        "✓ Enable HTTPS with valid SSL certificate", 
        "✓ Configure firewall rules and network security",
        "✓ Set up monitoring and alerting",
        "✓ Enable audit logging",
        "✓ Configure automated backups",
        "✓ Test disaster recovery procedures",
        "✓ Perform security vulnerability scan",
        "✓ Review and harden server configuration",
        "✓ Set up intrusion detection system",
        "✓ Configure rate limiting and DDoS protection",
        "✓ Validate all environment variables",
        "✓ Disable debug mode and development features",
        "✓ Set up log monitoring and SIEM",
        "✓ Configure security headers",
        "✓ Test authentication and authorization",
        "✓ Verify data encryption at rest and in transit",
        "✓ Set up security incident response plan",
        "✓ Perform penetration testing",
        "✓ Document security procedures"
    ]