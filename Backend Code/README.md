# Mancunian Trades Backend

A robust, secure, and scalable backend API for the Mancunian Trades marketplace platform.

## Features

### Authentication & Security
- JWT-based authentication with refresh tokens
- Role-based access control (Homeowner, Trader, Admin)
- Password validation with strong requirements
- Email verification for new accounts
- Rate limiting and brute-force protection
- CORS configuration with allowed origins

### Core APIs
- User management and authentication
- Job posting and matching
- Quote generation and management
- Review system
- Payment processing (via Stripe)
- File uploads for documents and images

### Technical Features
- FastAPI with Python 3.11+
- SQLAlchemy ORM with async support
- PostgreSQL database (with SQLite for development)
- Comprehensive logging and error handling
- Middleware stack for security and stability
- API documentation with OpenAPI/Swagger
- Health checks and monitoring endpoints

## Prerequisites

- Python 3.11+
- Poetry or pip for package management
- PostgreSQL 13+ (production) or SQLite (development)
- Git (optional but recommended)

## Quick Start

1. Clone the repository
```bash
git clone https://github.com/your-org/mancunian-trades
cd mancunian-trades/backend
```

2. Set up Python environment:
```bash
python -m venv venv
source venv/bin/activate  # On Windows: .\venv\Scripts\activate
pip install -r requirements.txt
```

3. Configure environment variables:
Create `.env` file with required configuration:
```env
# Database Configuration
DATABASE_URL="postgresql://username:password@localhost:5432/mancunian_trades"

# Security Settings
JWT_SECRET_KEY="your_secure_secret_key"  # Generate a secure key
JWT_ALGORITHM="HS256"
JWT_ACCESS_TOKEN_EXPIRE_MINUTES=30

# CORS Settings
ALLOWED_ORIGINS="http://localhost:3000,https://mancuniantrades.com"
```

4. Initialize the database:
```bash
alembic upgrade head
```

5. Start the development server:
```bash
uvicorn app.main:app --reload
```

The API will be available at `http://localhost:8000`.
API documentation is available at:
- Swagger UI: `http://localhost:8000/docs`
- ReDoc: `http://localhost:8000/redoc`

## Project Structure

```
backend/
├── alembic/                 # Database migrations
├── app/                     # Application package
│   ├── main.py             # FastAPI application
│   ├── database/           # Database configuration
│   ├── models/             # SQLAlchemy models
│   ├── routers/            # API routes
│   ├── schemas/            # Pydantic models
│   ├── services/           # Business logic
│   └── security/           # Security middleware
├── tests/                  # Test suite
├── .env                    # Environment variables
└── requirements.txt        # Dependencies
```

## API Documentation

### Authentication Endpoints

- `POST /auth/register`
  - Register a new user (homeowner or trader)
  - Returns access and refresh tokens

- `POST /auth/login`
  - Login with email and password
  - Returns access and refresh tokens

- `POST /auth/refresh`
  - Get new access token using refresh token

- `GET /auth/me`
  - Get current user information

### Response Examples

Successful registration/login:
```json
{
    "access_token": "eyJ0eXAiO...",
    "refresh_token": "eyJ0eXAiO...",
    "token_type": "bearer",
    "expires_in": 1800
}
```

Current user info:
```json
{
    "id": 1,
    "email": "user@example.com",
    "username": "johndoe",
    "full_name": "John Doe",
    "role": "homeowner",
    "is_active": true,
    "is_verified": true
}
```

## Testing

Run the test suite:
```bash
pytest
```

With coverage:
```bash
pytest --cov=app tests/
```

## Development Guidelines

1. Always write tests for new features
2. Use type hints for better code quality
3. Follow PEP 8 style guide
4. Document all public APIs
5. Keep dependencies up to date

## Security Best Practices

1. Never commit sensitive data to version control
2. Always use environment variables for secrets
3. Implement rate limiting for public endpoints
4. Validate all input data
5. Use secure password hashing
6. Implement proper CORS policies
7. Keep dependencies updated for security patches

## Deployment

### Production Setup

1. Set up PostgreSQL database
2. Configure environment variables
3. Run database migrations
4. Start with production server (e.g., Gunicorn)
5. Set up reverse proxy (e.g., Nginx)
6. Configure SSL/TLS
7. Set up monitoring

### Docker Deployment

```Dockerfile
FROM python:3.11-slim

WORKDIR /app
COPY requirements.txt .
RUN pip install -r requirements.txt
COPY . .

CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8000"]
```

Build and run:
```bash
docker build -t mancunian-trades-api .
docker run -p 8000:8000 mancunian-trades-api
```

## Monitoring and Maintenance

- Use `/api/health` endpoint for health checks
- Monitor error rates and response times
- Set up alerts for critical errors
- Regular database backups
- Log rotation and management

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Write/update tests
5. Submit a pull request

## License

Copyright © 2024 Mancunian Trades. All rights reserved.