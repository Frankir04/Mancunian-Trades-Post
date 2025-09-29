# Mancunian Trades Post - Backend Setup Guide

## Overview

The Mancunian Trades Post backend is built using **Next.js API routes** with **Prisma ORM** for PostgreSQL database management. This provides a full-stack solution within a single Next.js application.

## Architecture

```
Backend Stack:
├── Next.js API Routes (Backend API)
├── Prisma ORM (Database Management)
├── PostgreSQL (Database)
├── JWT Authentication
├── bcrypt (Password Hashing)
└── TypeScript (Type Safety)
```

## Database Setup

### 1. Install PostgreSQL

**Windows:**
```powershell
# Using Chocolatey
choco install postgresql

# Or download from: https://www.postgresql.org/download/windows/
```

**macOS:**
```bash
brew install postgresql
brew services start postgresql
```

**Linux (Ubuntu/Debian):**
```bash
sudo apt update
sudo apt install postgresql postgresql-contrib
sudo systemctl start postgresql
sudo systemctl enable postgresql
```

### 2. Create Database and User

```sql
-- Connect to PostgreSQL
psql -U postgres

-- Create database
CREATE DATABASE mancunian_trades_post;

-- Create user (optional - for production security)
CREATE USER mtp_user WITH ENCRYPTED PASSWORD 'secure_password_here';
GRANT ALL PRIVILEGES ON DATABASE mancunian_trades_post TO mtp_user;

-- Exit PostgreSQL
\q
```

### 3. Configure Environment Variables

Copy `.env.example` to `.env.local`:

```bash
cp .env.example .env.local
```

Update `.env.local` with your database credentials:

```env
DATABASE_URL="postgresql://mtp_user:secure_password_here@localhost:5432/mancunian_trades_post"
DIRECT_URL="postgresql://mtp_user:secure_password_here@localhost:5432/mancunian_trades_post"
JWT_SECRET="your-super-secure-jwt-secret-minimum-32-characters-long"
```

## Backend Dependencies

Install the required packages:

```bash
npm install
# Dependencies are already in package.json:
# - @prisma/client
# - prisma
# - bcrypt
# - @types/bcrypt
# - jsonwebtoken
# - @types/jsonwebtoken
```

## Database Migration

### 1. Generate and Run Migrations

```bash
# Generate Prisma client
npx prisma generate

# Run database migrations
npx prisma db push

# Optional: Seed database with sample data
npx prisma db seed
```

### 2. Database Schema

The current schema includes:

- **Users** - Authentication and user management
- **Customers** - Customer relationship management
- **Parts** - Parts catalog with search capabilities

View the full schema in `prisma/schema.prisma`.

## API Endpoints

### Authentication

- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `POST /api/auth/logout` - User logout

### Customers (CRUD)

- `GET /api/customers` - List customers (with pagination, search)
- `POST /api/customers` - Create new customer
- `GET /api/customers/[id]` - Get customer details
- `PUT /api/customers/[id]` - Update customer
- `DELETE /api/customers/[id]` - Delete customer

### Parts (CRUD + Search)

- `GET /api/parts` - Search parts (with filters, pagination)
- `POST /api/parts` - Add new part (traders only)
- `GET /api/parts/[id]` - Get part details
- `PUT /api/parts/[id]` - Update part (traders only)
- `DELETE /api/parts/[id]` - Delete part (traders only)

## Security Features

### 1. Authentication
- JWT token-based authentication
- Password hashing with bcrypt (12 salt rounds)
- Role-based access control (homeowner, trader, admin)

### 2. Authorization
- Protected routes require valid JWT token
- Role-based permissions for sensitive operations
- Input validation and sanitization

### 3. Data Protection
- SQL injection prevention via Prisma ORM
- Input validation for all API endpoints
- Error message sanitization

## Development

### 1. Start Development Server

```bash
npm run dev
```

The API will be available at `http://localhost:3000/api/`

### 2. Database Management

```bash
# View database in Prisma Studio
npx prisma studio

# Reset database (careful - deletes all data!)
npx prisma migrate reset

# Deploy migrations to production
npx prisma migrate deploy
```

### 3. Testing

Run the backend API tests:

```bash
# Run all tests
npm test

# Run backend-specific tests
npm test backend-api.test.ts

# Run tests in watch mode
npm test:watch
```

## API Usage Examples

### Authentication

```javascript
// Register user
const response = await fetch('/api/auth/register', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    email: 'user@example.com',
    password: 'securePassword123',
    name: 'John Smith',
    role: 'homeowner'
  })
});

// Login
const loginResponse = await fetch('/api/auth/login', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    email: 'user@example.com',
    password: 'securePassword123'
  })
});

const { token } = await loginResponse.json();
```

### Customer Management

```javascript
// Create customer
const customer = await fetch('/api/customers', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${token}`
  },
  body: JSON.stringify({
    name: 'Jane Doe',
    email: 'jane@example.com',
    phone: '07123456789'
  })
});

// Search customers
const customers = await fetch('/api/customers?search=jane&limit=10', {
  headers: { 'Authorization': `Bearer ${token}` }
});
```

### Parts Search

```javascript
// Search parts
const parts = await fetch('/api/parts?search=copper&supplier=PlumbCorp&limit=20', {
  headers: { 'Authorization': `Bearer ${token}` }
});

// Add part (traders only)
const newPart = await fetch('/api/parts', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${token}`
  },
  body: JSON.stringify({
    productName: 'Copper Pipe 22mm',
    productCode: 'CP22',
    priceVat: 25.99,
    supplier: 'PlumbCorp',
    category: 'Pipes',
    inStock: true
  })
});
```

## Troubleshooting

### Common Issues

1. **Database Connection Failed**
   ```bash
   # Check PostgreSQL is running
   pg_ctl status
   
   # Restart PostgreSQL
   brew services restart postgresql  # macOS
   sudo systemctl restart postgresql  # Linux
   ```

2. **Prisma Client Generation Issues**
   ```bash
   # Regenerate Prisma client
   npx prisma generate
   
   # Clear node_modules and reinstall
   rm -rf node_modules package-lock.json
   npm install
   ```

3. **JWT Token Issues**
   - Ensure JWT_SECRET is at least 32 characters long
   - Check token expiry settings in `.env.local`
   - Verify Authorization header format: `Bearer <token>`

4. **CORS Issues**
   - Update CORS_ORIGIN in `.env.local`
   - Check Next.js API route middleware

### Debugging

Enable debug logging:

```bash
# Set debug environment variable
DEBUG=prisma:* npm run dev

# Or add to .env.local
DEBUG=prisma:query,prisma:info,prisma:warn
```

## Production Deployment

### Environment Variables

Update all secrets for production:

```env
JWT_SECRET="production-jwt-secret-at-least-32-characters-long"
NEXTAUTH_SECRET="production-nextauth-secret"
DATABASE_URL="production-postgresql-connection-string"
BCRYPT_SALT_ROUNDS=14
```

### Database

```bash
# Deploy migrations to production
npx prisma migrate deploy

# Generate production Prisma client
npx prisma generate
```

### Security Checklist

- [ ] Update all default passwords and secrets
- [ ] Enable SSL for database connections
- [ ] Set up proper CORS origins
- [ ] Configure rate limiting
- [ ] Enable database backups
- [ ] Set up error monitoring (Sentry, etc.)
- [ ] Configure proper logging

## Support

For issues and questions:

1. Check this README
2. Review API tests in `tests/contract/backend-api.test.ts`
3. Check Prisma documentation: https://www.prisma.io/docs
4. Check Next.js API routes documentation: https://nextjs.org/docs/api-routes/introduction

## API Documentation

The API follows REST conventions with JSON request/response bodies. All protected endpoints require a valid JWT token in the Authorization header.

**Response Format:**
```javascript
{
  "ok": true,
  "data": { /* response data */ },
  "message": "Success message",
  // Pagination (for list endpoints)
  "pagination": {
    "total": 100,
    "limit": 20,
    "offset": 0,
    "hasMore": true
  }
}
```

**Error Format:**
```javascript
{
  "ok": false,
  "error": "Error type",
  "message": "Human-readable error message"
}
```