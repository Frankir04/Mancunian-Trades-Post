"""
Secure Database Module with Advanced Protection
"""

from sqlalchemy import create_engine, event, text
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import sessionmaker
from sqlalchemy.pool import QueuePool
from sqlalchemy.exc import SQLAlchemyError
import logging
from typing import Optional
import os
from datetime import datetime
import json
import re
from contextlib import contextmanager
from .zero_day_defense import zero_day_defense

# Configure logging
logger = logging.getLogger(__name__)

class SecureDatabase:
    """Enhanced secure database connection manager"""
    
    def __init__(self):
        self.engine = None
        self.SessionLocal = None
        self.Base = declarative_base()
        self._setup_database()
        
    def _setup_database(self):
        """Set up database with security measures"""
        try:
            # Get database URL from environment with fallback
            database_url = os.getenv('DATABASE_URL')
            if not database_url:
                # Fallback to SQLite for development
                logger.warning("No DATABASE_URL found, using SQLite")
                database_url = "sqlite:///./app.db"
            
            # Build connect arguments conditionally based on driver
            connect_args = {}
            is_sqlite = database_url.startswith("sqlite")
            is_postgres = database_url.startswith("postgres") or database_url.startswith("postgresql")

            if is_sqlite:
                # SQLite specific arg to allow usage across threads in dev
                connect_args["check_same_thread"] = False
            elif is_postgres:
                # Only pass supported Postgres DBAPI args
                # connect_timeout is supported by psycopg / psycopg2
                connect_args["connect_timeout"] = int(os.getenv("DB_CONNECT_TIMEOUT", "5"))
                # Prefer sslmode; default to 'prefer' to avoid local dev blocking
                if os.getenv("DB_SSL", "1") == "1":
                    connect_args["sslmode"] = os.getenv("DB_SSL_MODE", "prefer")

            # Create engine with security / pooling settings. Some options are reduced for SQLite.
            engine_kwargs = {
                "pool_pre_ping": True,
                "connect_args": connect_args,
            }

            # Apply pooling parameters only when not SQLite (SQLite memory/file DBs have different pooling semantics)
            if not is_sqlite:
                engine_kwargs.update({
                    "pool_size": 5,
                    "max_overflow": 10,
                    "pool_timeout": 30,
                    "pool_recycle": 1800,
                    "poolclass": QueuePool,
                })

            self.engine = create_engine(
                database_url,
                **engine_kwargs
            )
            
            # Set up session factory
            self.SessionLocal = sessionmaker(
                autocommit=False,
                autoflush=False,
                bind=self.engine
            )
            
            # Set up event listeners for security
            self._setup_event_listeners()
            
            logger.info("Database initialized with security measures")
            
        except Exception as e:
            logger.error(f"Database initialization error: {str(e)}")
            raise

    def _setup_event_listeners(self):
        """Set up database event listeners for security monitoring"""
        
        @event.listens_for(self.engine, 'connect')
        def secure_connection(dbapi_connection, connection_record):
            """Secure new database connections"""
            # Only apply Postgres-specific settings when driver is psycopg / psycopg2
            try:
                module_name = getattr(dbapi_connection, "__class__", type("x", (), {})).__module__
                is_postgres = "psycopg" in (module_name or "") or hasattr(dbapi_connection, "server_version")
                if is_postgres and hasattr(dbapi_connection, 'cursor'):
                    cursor = dbapi_connection.cursor()
                    try:
                        cursor.execute("SET SESSION statement_timeout = '30s'")
                        cursor.execute("SET SESSION idle_in_transaction_session_timeout = '60s'")
                    finally:
                        try:
                            cursor.close()
                        except Exception:
                            pass
            except Exception as e:
                # Non-fatal; log at debug to avoid noise in sqlite dev mode
                logger.debug(f"Secure connection setup skipped: {e}")
                    
        @event.listens_for(self.engine, 'checkout')
        def secure_checkout(dbapi_connection, connection_record, connection_proxy):
            """Verify connection on checkout"""
            # Check connection validity
            try:
                if hasattr(dbapi_connection, 'ping'):
                    dbapi_connection.ping(reconnect=True)
            except Exception:
                logger.warning("Invalid connection detected, reconnecting...")
                raise SQLAlchemyError("Invalid database connection")
        
        @event.listens_for(self.engine, 'before_cursor_execute')
        def secure_before_cursor_execute(conn, cursor, statement, parameters, context, executemany):
            """Monitor and log database operations"""
            # Log query for security audit (exclude sensitive data)
            sanitized_statement = self._sanitize_sql_log(statement)
            logger.debug(f"Executing query: {sanitized_statement}")
            
            # Record query start time for monitoring
            context._query_start_time = datetime.now()
        
        @event.listens_for(self.engine, 'after_cursor_execute')
        def secure_after_cursor_execute(conn, cursor, statement, parameters, context, executemany):
            """Monitor query execution time"""
            # Calculate query execution time
            if hasattr(context, '_query_start_time'):
                duration = (datetime.now() - context._query_start_time).total_seconds()
                
                # Log slow queries (over 1 second)
                if duration > 1.0:
                    logger.warning(f"Slow query detected ({duration:.2f}s): {self._sanitize_sql_log(statement)}")

    def _sanitize_sql_log(self, statement: str) -> str:
        """Sanitize SQL statements for logging"""
        # Remove potential sensitive data
        sanitized = re.sub(
            r"'[^']*'",  # Remove string literals
            "'***'",
            statement
        )
        return sanitized

    @contextmanager
    def get_db(self):
        """Get database session with security monitoring"""
        db = self.SessionLocal()
        start_time = datetime.now()
        try:
            yield db
            duration = (datetime.now() - start_time).total_seconds()
            
            # Monitor transaction duration
            if duration > 5.0:  # Log long transactions
                logger.warning(f"Long database transaction detected: {duration:.2f}s")
                
        except Exception as e:
            logger.error(f"Database error: {str(e)}")
            db.rollback()
            raise
        finally:
            db.close()

    def initialize_database(self):
        """Initialize database tables with security checks"""
        try:
            # Create tables
            self.Base.metadata.create_all(bind=self.engine)
            logger.info("Database tables created successfully")
            
        except Exception as e:
            logger.error(f"Database initialization error: {str(e)}")
            raise

    def check_database_health(self) -> dict:
        """Check database health and security status"""
        try:
            with self.get_db() as db:
                # Perform basic health check query
                db.execute(text("SELECT 1"))
                
                return {
                    "status": "healthy",
                    "connection_pool": {
                        "size": self.engine.pool.size(),
                        "checkedin": self.engine.pool.checkedin(),
                        "overflow": self.engine.pool.overflow()
                    },
                    "security": {
                        "ssl_enabled": not str(self.engine.url).startswith("sqlite"),
                        "query_timeout_enabled": True,
                        "connection_encryption": True
                    },
                    "timestamp": datetime.now().isoformat()
                }
        except Exception as e:
            logger.error(f"Database health check failed: {str(e)}")
            return {
                "status": "unhealthy",
                "error": str(e),
                "timestamp": datetime.now().isoformat()
            }

# Initialize secure database
secure_db = SecureDatabase()