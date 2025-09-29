"""
Test security features
"""
import pytest
from fastapi.testclient import TestClient
from tests.conftest import client, test_token, auth_headers, test_db

def test_health_check(client: TestClient):
    """Test health check endpoint"""
    response = client.get("/api/health")
    assert response.status_code == 200
    data = response.json()
    assert data["status"] == "healthy"
    assert "version" in data
    assert "service" in data

def test_unauthorized_access(client: TestClient):
    """Test that protected endpoints require authentication"""
    response = client.get("/api/protected")
    assert response.status_code == 401
    assert "detail" in response.json()

def test_authorized_access(client: TestClient, auth_headers: dict):
    """Test access to protected endpoints with valid token"""
    response = client.get("/api/protected", headers=auth_headers)
    assert response.status_code == 200
    data = response.json()
    assert "user" in data
    assert "timestamp" in data

def test_invalid_token(client: TestClient):
    """Test that invalid tokens are rejected"""
    headers = {"Authorization": "Bearer invalid_token"}
    response = client.get("/api/protected", headers=headers)
    assert response.status_code == 401
    assert "detail" in response.json()

def test_login_validation(client: TestClient):
    """Test login input validation"""
    invalid_data = {"email": "not_an_email", "password": "123"}
    response = client.post("/api/auth/login", json=invalid_data)
    assert response.status_code == 400
    assert "detail" in response.json()

def test_brute_force_protection(client: TestClient):
    """Test protection against brute force attacks"""
    invalid_data = {"email": "test@example.com", "password": "wrong_password"}
    
    # Try multiple failed login attempts
    for _ in range(6):  # One more than allowed
        response = client.post("/api/auth/login", json=invalid_data)
    
    assert response.status_code == 429
    assert "detail" in response.json()

@pytest.mark.security
def test_security_headers(client: TestClient):
    """Test that security headers are present"""
    response = client.get("/api/health")
    headers = response.headers
    
    # Check response time header
    assert "x-process-time" in headers
    # Check request ID header
    assert "x-request-id" in headers
    # Check API version header
    assert "x-api-version" in headers