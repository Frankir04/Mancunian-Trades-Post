# Tasks: Flagship AI-Powered Traders Marketplace

**Input**: Design documents from `/specs/001-flagship-ai-powered/`
**Prerequisites**: plan.md (required), research.md, data-model.md, contracts/

## Execution Flow (main)
```
1. Load plan.md from feature directory
   → If not found: ERROR "No implementation plan found"
2. Load optional design documents:
   → data-model.md: Extract entities → model tasks
   → contracts/: Each file → contract test task
   → research.md: Extract decisions → setup tasks
3. Generate tasks by category:
   → Setup: project init, dependencies, linting
   → Tests: contract tests, integration tests
   → Core: models, services, endpoints
   → Integration: DB, middleware, logging
   → Polish: unit tests, performance, docs
4. Apply task rules:
   → Different files = mark [P] for parallel
   → Same file = sequential (no [P])
   → Tests before implementation (TDD)
5. Number tasks sequentially (T001, T002...)
6. Validate completeness
```

## Phase 3.1: Setup
- [ ] T001 Ensure dev prerequisites (Node.js 18+, Git) documented in `README.md`
- [ ] T002 Add linting/formatting config: ESLint + Prettier in repo root (`.eslintrc.json`, `.prettierrc`)
- [ ] T003 [P] Initialize Prisma schema file `prisma/schema.prisma` (entities from data-model.md)
- [ ] T004 [P] Create env template updates for DB/Stripe/Auth in `.env.example`
- [ ] T005 Configure Jest + ts-jest + Supertest for API route tests (`jest.config.ts`, `tests/setup.ts`)

## Phase 3.2: Tests First (TDD)
- [ ] T006 [P] Contract test POST /jobs → `tests/contract/jobs.post.test.ts`
- [ ] T007 [P] Contract test GET /jobs/{jobId}/shortlist → `tests/contract/jobs.shortlist.get.test.ts`
- [ ] T008 [P] Contract test POST /quotes → `tests/contract/quotes.post.test.ts`
- [ ] T009 [P] Contract test PATCH /quotes/{quoteId} → `tests/contract/quotes.patch.test.ts`
- [ ] T010 [P] Contract test POST /reviews → `tests/contract/reviews.post.test.ts`
- [ ] T011 [P] Contract test GET /profiles/{traderId} → `tests/contract/profiles.get.test.ts`
- [ ] T012 [P] Contract test POST /subscriptions → `tests/contract/subscriptions.post.test.ts`
- [ ] T013 [P] Contract test POST /webhooks/stripe → `tests/contract/webhooks.stripe.post.test.ts`
- [ ] T014 Integration test: Quickstart happy path → `tests/integration/quickstart.happy.test.ts`
- [ ] T015 Integration test: Auth + role onboarding → `tests/integration/auth.onboarding.test.ts`
- [ ] T016 Integration test: Lead counting + gating → `tests/integration/leads.gating.test.ts`

## Phase 3.3: Core Implementation (ONLY after tests are failing)
- [ ] T017 [P] Define Prisma models in `prisma/schema.prisma` (User, TraderProfile, Job, Match, Quote, Review, Subscription)
- [ ] T018 [P] DB client and repository helpers → `src/lib/db.ts`, `src/lib/repos/*`
- [ ] T019 [P] Validation schemas (zod) → `src/lib/validation/*`
- [ ] T020 Implement POST `/api/jobs` route → `src/app/api/jobs/route.ts`
- [ ] T021 Implement GET `/api/jobs/[jobId]/shortlist` → `src/app/api/jobs/[jobId]/shortlist/route.ts`
- [ ] T022 Implement POST `/api/quotes` → `src/app/api/quotes/route.ts`
- [ ] T023 Implement PATCH `/api/quotes/[quoteId]` → `src/app/api/quotes/[quoteId]/route.ts`
- [ ] T024 Implement POST `/api/reviews` → `src/app/api/reviews/route.ts`
- [ ] T025 Implement GET `/api/profiles/[traderId]` → `src/app/api/profiles/[traderId]/route.ts`
- [ ] T026 Implement POST `/api/subscriptions` → `src/app/api/subscriptions/route.ts`
- [ ] T027 Implement POST `/api/webhooks/stripe` → `src/app/api/webhooks/stripe/route.ts`

## Phase 3.4: Integration
- [ ] T028 Auth: Configure NextAuth (passwordless email; optional Google/Apple) → `src/app/api/auth/[...nextauth]/route.ts`
- [ ] T029 Subscription gating + lead counting middleware → `src/middleware.ts`
- [ ] T030 Matching service (rules + vector candidate selection + explainability stub) → `src/lib/matching.ts`
- [ ] T031 Quote Builder suggestions service (AI stub) → `src/lib/quotes/ai_suggestions.ts`
- [ ] T032 Verification status surface (ID/insurance) in profile responses → `src/lib/profiles.ts`
- [ ] T033 Moderation heuristics and queue stub → `src/lib/moderation.ts`
- [ ] T034 Rate limiting for job posts and messages → `src/lib/rate-limit.ts`

## Phase 3.5: Polish
- [ ] T035 [P] Seed scripts for demo data → `scripts/seed.ts`
- [ ] T036 [P] Unit tests for validation schemas → `tests/unit/validation.test.ts`
- [ ] T037 [P] Performance checks (shortlist p95 <3s) → `tests/perf/shortlist.test.ts`
- [ ] T038 Update `README.md` quickstart and environment docs
- [ ] T039 Update `docs/next-steps.md` with chosen vendors and links
- [ ] T040 Manual QA checklist → `docs/qa-checklist.md`

## Dependencies
- Tests (T006–T016) MUST be written and failing before implementing T017+
- Prisma models (T017) unblock DB helpers (T018) and endpoints (T020–T027)
- Auth (T028) may be stubbed for contract tests; full flow before lead gating (T029)
- Matching (T030) can start simple; improve iteratively without breaking contracts

## Parallel Examples
```
# Run these in parallel (different files):
T006, T007, T008, T009  # Contract tests for jobs/quotes
T017, T018, T019        # Models, DB helpers, validation (after tests exist)
T035, T036              # Seeds + unit tests (post-core)
```

## Validation Checklist
- [ ] All contract endpoints have tests and implementation tasks
- [ ] All entities mapped to models
- [ ] Tests precede implementation
- [ ] [P] tasks do not touch the same files
- [ ] Performance and QA accounted for
