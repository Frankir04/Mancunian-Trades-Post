"""
Test configuration and fixtures
"""
import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from sqlalchemy.pool import StaticPool
import os
import sys
from typing import Generator

# Add the parent directory to Python path
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

# Set testing environment
os.environ['TESTING'] = 'yes'

# Import the FastAPI app and database modules
from app.main import app
from app.database import Base
from app.security import get_test_token

# Create in-memory test database
TEST_SQLALCHEMY_DATABASE_URL = "sqlite:///:memory:"

engine = create_engine(
    TEST_SQLALCHEMY_DATABASE_URL,
    connect_args={"check_same_thread": False},
    poolclass=StaticPool,
)
TestingSessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

# Create test database tables
def setup_test_db() -> None:
    Base.metadata.create_all(bind=engine)

@pytest.fixture(autouse=True)
def setup_database():
    """Create test database before each test"""
    # Dispose any existing connections
    engine.dispose()
    # Create tables
    setup_test_db()
    yield
    # Drop tables
    Base.metadata.drop_all(bind=engine)
    # Dispose connections again
    engine.dispose()

@pytest.fixture
def test_db() -> Generator:
    """Get test database session"""
    db = None
    try:
        db = TestingSessionLocal()
        yield db
    finally:
        if db:
            db.close()
            # Also ensure we don't leave transactions hanging
            db.rollback()

@pytest.fixture
def client() -> TestClient:
    """Create test client"""
    return TestClient(app)

@pytest.fixture
def test_token() -> str:
    """Get test authentication token"""
    return get_test_token()

@pytest.fixture
def auth_headers(test_token: str) -> dict:
    """Get authentication headers"""
    return {"Authorization": f"Bearer {test_token}"}