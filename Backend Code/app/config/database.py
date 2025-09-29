"""
Database configuration for the application
"""
import os
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker

def get_database_url():
    """Get the database URL from environment or use default"""
    
    # Check for production database URL first
    database_url = os.getenv("DATABASE_URL")
    
    if database_url:
        return database_url
    
    # Default to SQLite for development
    # Get the Backend Code directory
    backend_dir = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
    db_dir = os.path.join(backend_dir, "data")
    
    if not os.path.exists(db_dir):
        os.makedirs(db_dir)
    
    return f"sqlite:///{os.path.join(db_dir, 'mancunian_trades.db')}"

def get_engine():
    """Create and return database engine"""
    database_url = get_database_url()
    
    if database_url.startswith("sqlite"):
        return create_engine(database_url, connect_args={"check_same_thread": False})
    else:
        return create_engine(database_url)

def get_session_local():
    """Create and return session local"""
    engine = get_engine()
    return sessionmaker(autocommit=False, autoflush=False, bind=engine)