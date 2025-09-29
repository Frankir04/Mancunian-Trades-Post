# Mancunian Trades Post

![CI](https://github.com/your-org-or-user/your-repo/actions/workflows/ci.yml/badge.svg)
![codecov](https://codecov.io/gh/your-org-or-user/your-repo/branch/main/graph/badge.svg)

A modern, full-stack marketplace application connecting homeowners with local traders in Manchester. Built with Next.js, TypeScript, Prisma, and PostgreSQL.

## ✨ Features

### 🏠 **For Homeowners**
- Browse and hire qualified local traders
- Post job requirements and receive quotes
- Customer relationship management
- Subscription-based access to premium features
- Secure authentication and profile management

### 🔧 **For Traders**  
- Professional profile management
- Parts catalog and inventory search
- Lead generation and quote management
- Customer management tools
- Business analytics and insights

### 🚀 **Technical Features**
- **Responsive Design** - Works seamlessly on desktop, tablet, and mobile
- **Secure Authentication** - JWT-based auth with bcrypt password hashing
- **Real-time Search** - Fast parts catalog search with filters
- **Role-based Access** - Different permissions for homeowners vs traders
- **RESTful API** - Complete backend with comprehensive endpoints
- **Database Management** - PostgreSQL with Prisma ORM
- **Type Safety** - Full TypeScript implementation
- **Testing** - Comprehensive test suite with Jest

## 🏗️ Architecture

```
Frontend (Next.js)
├── React Components (TypeScript)
├── Responsive CSS (Mobile-first)
├── Authentication UI
└── Subscription/Payment Flow

Backend (Next.js API Routes)
├── JWT Authentication
├── Customer Management CRUD
├── Parts Search & Management
├── User Registration/Login
└── Role-based Authorization

Database (PostgreSQL + Prisma)
├── Users & Authentication
├── Customer Relationships
├── Parts Catalog
└── Business Data
```

## 🚀 Quick Start

### Prerequisites

- **Node.js 18+** - [Download here](https://nodejs.org/)
- **PostgreSQL** - [Download here](https://www.postgresql.org/download/)
- **Git** (optional but recommended)

### 1. Clone and Install

## Run locally (Windows PowerShell)

1) Install Node.js 18+ and PNPM or NPM.
2) Install deps:
```powershell
npm install
```
3) (Optional) Configure site URL for social images:
Create `.env.local` from the example and set your URL
```powershell
cp .env.local.example .env.local
```
Edit `.env.local` to set `NEXT_PUBLIC_SITE_URL`.

4) Start dev server:
```powershell
npm run dev
```
5) Open http://localhost:3000

## Scripts
- `npm run dev`: Start Next dev server
- `npm run build`: Build for production
- `npm start`: Start production server
- `npm test`: Run Jest tests
- `npm run test:coverage`: Run tests with coverage

## Structure
- `src/app/page.tsx`: Landing
- `src/app/pricing/page.tsx`: Pricing
- `src/app/opengraph-image.tsx`: Dynamic OG image
- `src/app/twitter-image.tsx`: Dynamic Twitter image
- `src/app/api/health/route.ts`: API health endpoint
- `docs/`: PRD, pricing, AI features

## Next steps
See `docs/PRD.md` and `docs/ai-features.md` for roadmap.

## CI
GitHub Actions runs install, lint, build, and tests on push/PR (Node 18/20). Coverage is uploaded as an artifact from Node 20 builds.

To enable production deploys via Vercel from `main`:
- Add repository secrets: `VERCEL_TOKEN`, `VERCEL_ORG_ID`, `VERCEL_PROJECT_ID`.
- The workflow will pull env, build, and deploy using Vercel’s prebuilt flow.

To enable Codecov reporting:
- Create a project on Codecov and add `CODECOV_TOKEN` as a GitHub secret.
- The CI workflow uploads `./coverage/lcov.info` on Node 20 builds.
