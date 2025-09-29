# PostgreSQL Database Setup and Configuration

## 1. Install PostgreSQL Dependencies

```bash
# In Backend Code directory
pip install psycopg2-binary sqlalchemy alembic
```

## 2. Database Configuration

Create `.env` file in Backend Code directory:

```env
# Database Configuration
DATABASE_URL=postgresql://username:password@localhost:5432/mancunian_trades
DB_HOST=localhost
DB_PORT=5432
DB_NAME=mancunian_trades
DB_USER=username
DB_PASSWORD=password

# JWT Configuration
JWT_SECRET_KEY=your-super-secret-jwt-key-here
JWT_ALGORITHM=HS256
JWT_EXPIRE_HOURS=24

# Email Configuration
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your-email@gmail.com
SMTP_PASSWORD=your-app-password

# Stripe Configuration (for production)
STRIPE_SECRET_KEY=sk_test_...
STRIPE_WEBHOOK_SECRET=whsec_...

# Other Settings
ENVIRONMENT=development
DEBUG=True
CORS_ORIGINS=["http://localhost:3000","http://localhost:3008"]
```

## 3. Database Models (SQLAlchemy)

Create `app/models/database.py`:

```python
from sqlalchemy import create_engine, Column, Integer, String, DateTime, Float, Boolean, Text, ForeignKey
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import sessionmaker, relationship
from datetime import datetime
import os

DATABASE_URL = os.getenv('DATABASE_URL', 'sqlite:///./mancunian_trades.db')

engine = create_engine(DATABASE_URL)
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
Base = declarative_base()

class User(Base):
    __tablename__ = "users"
    
    id = Column(String, primary_key=True, index=True)
    email = Column(String, unique=True, index=True)
    name = Column(String)
    role = Column(String)  # 'trader', 'homeowner', 'admin'
    password_hash = Column(String)
    created_at = Column(DateTime, default=datetime.utcnow)
    is_active = Column(Boolean, default=True)
    
    # Relationships
    jobs_posted = relationship("Job", back_populates="homeowner", foreign_keys="Job.homeowner_id")
    applications = relationship("JobApplication", back_populates="trader")

class Job(Base):
    __tablename__ = "jobs"
    
    id = Column(String, primary_key=True, index=True)
    title = Column(String, nullable=False)
    description = Column(Text, nullable=False)
    category = Column(String, nullable=False)
    area = Column(String, nullable=False)
    budget = Column(Float, nullable=True)
    urgency = Column(String, default="normal")
    status = Column(String, default="open")  # 'open', 'in_progress', 'completed', 'cancelled'
    created_at = Column(DateTime, default=datetime.utcnow)
    homeowner_id = Column(String, ForeignKey("users.id"))
    
    # Relationships
    homeowner = relationship("User", back_populates="jobs_posted", foreign_keys=[homeowner_id])
    applications = relationship("JobApplication", back_populates="job")

class JobApplication(Base):
    __tablename__ = "job_applications"
    
    id = Column(String, primary_key=True, index=True)
    job_id = Column(String, ForeignKey("jobs.id"))
    trader_id = Column(String, ForeignKey("users.id"))
    status = Column(String, default="pending")  # 'pending', 'accepted', 'rejected'
    message = Column(Text, nullable=True)
    quote_amount = Column(Float, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)
    
    # Relationships
    job = relationship("Job", back_populates="applications")
    trader = relationship("User", back_populates="applications")

# Create tables
def create_tables():
    Base.metadata.create_all(bind=engine)

# Database dependency
def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
```

## 4. Alembic Migration Setup

Initialize Alembic:

```bash
cd Backend Code
alembic init alembic
```

Update `alembic.ini`:

```ini
sqlalchemy.url = postgresql://username:password@localhost:5432/mancunian_trades
```

Update `alembic/env.py`:

```python
from app.models.database import Base
target_metadata = Base.metadata
```

Create initial migration:

```bash
alembic revision --autogenerate -m "Initial migration"
alembic upgrade head
```

## 5. PostgreSQL Installation Steps

### Windows (using Docker):

```bash
# Pull PostgreSQL Docker image
docker pull postgres:15

# Run PostgreSQL container
docker run --name mancunian-trades-db \
  -e POSTGRES_DB=mancunian_trades \
  -e POSTGRES_USER=username \
  -e POSTGRES_PASSWORD=password \
  -p 5432:5432 \
  -d postgres:15
```

### Windows (native installation):

1. Download PostgreSQL from https://www.postgresql.org/download/windows/
2. Install with default settings
3. Create database:

```sql
CREATE DATABASE mancunian_trades;
CREATE USER username WITH PASSWORD 'password';
GRANT ALL PRIVILEGES ON DATABASE mancunian_trades TO username;
```

## 6. Update Backend Code

Modify `app/main.py` to use real database:

```python
from .models.database import create_tables, get_db
from sqlalchemy.orm import Session

# Create tables on startup
@app.on_event("startup")
async def startup_event():
    create_tables()

# Update endpoints to use database
@app.post("/api/jobs")
async def create_job(job_data: JobCreateRequest, db: Session = Depends(get_db)):
    # Real database operations instead of in-memory storage
    pass
```

## 7. Connection Testing

Test database connection:

```python
# test_db.py
from app.models.database import engine, SessionLocal
from sqlalchemy import text

def test_connection():
    try:
        with engine.connect() as connection:
            result = connection.execute(text("SELECT 1"))
            print("✅ Database connection successful")
            return True
    except Exception as e:
        print(f"❌ Database connection failed: {e}")
        return False

if __name__ == "__main__":
    test_connection()
```

## 8. Production Deployment

For production, use managed PostgreSQL:
- AWS RDS PostgreSQL
- Google Cloud SQL
- Heroku Postgres
- DigitalOcean Managed Database

Update environment variables for production:

```env
DATABASE_URL=postgresql://user:pass@prod-host:5432/dbname
ENVIRONMENT=production
DEBUG=False
```

## 9. Backup and Monitoring

Setup automated backups:

```bash
# Daily backup script
pg_dump -h localhost -U username mancunian_trades > backup_$(date +%Y%m%d).sql
```

Add database monitoring:
- Connection pool monitoring
- Query performance tracking
- Disk usage alerts
- Connection count monitoring