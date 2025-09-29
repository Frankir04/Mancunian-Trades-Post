# Next Implementation Steps

## 1) Accounts & Auth
- Use NextAuth.js with Email (magic link) + OAuth (optional Google/Apple) for both roles.
- Roles: `trader` and `homeowner`. Post-signup role selection and onboarding wizards.

## 2) Database & Schema
- Stack: Supabase (Postgres) + Prisma.
- Tables minimal v0:
  - User (id, email, name, role)
  - TraderProfile (userId FK, trades[], bio, coverageRadiusKm, verificationStatus, badges[])
  - Job (homeownerId, trade, location, budgetRange, urgency, description, media[], status)
  - Match (jobId, traderId, score, reasons[])
  - Quote (jobId, traderId, items JSONB, total, vat, status)
  - Review (jobId, reviewerId, rating, comment, media[], verified)
  - Subscription (traderId, plan, status, renewAt)

## 3) Subscriptions (Stripe)
- Stripe Products: Starter £0, Pro £39, Elite AI £99.
- Stripe Billing portal + webhooks to sync `Subscription` table.
- Feature gating utility to check plan limits and AI unlocks.

## 4) Job Intake → Matching → Messaging
- Intake wizard: address autocomplete, photo uploads, budget range, urgency.
- Matching service: rule-based + prompt/embedding hybrid, store `Match` with explainability.
- Messaging: simple thread per job (trader/homeowner), status pipeline.

## 5) Verification & Trust
- Vendor: Stripe Identity or Onfido for ID; upload insurance docs with expiry tracking.
- Badges: ID verified, Insurance valid, Trade body member; show prominently on profiles.

## 6) AI Integrations
- Start with server-side LLM calls (OpenAI/Azure/OpenRouter) and guardrails.
- Implement: Job summary, suggested responses (Pro); Quote Builder+, Profile Assistant, Insights (Elite).

## 7) Analytics & Quality
- Track lead quality, conversion rates, response times; feedback loop on match quality.
- Basic admin dashboard for moderation and disputes.

## 8) Tech Tasks Backlog
- Set up ESLint + Prettier
- File upload (S3 or Supabase Storage) with signed URLs
- Rate limiting and bot protection on job posts
- Error tracking (Sentry)

## Env Vars (planned)
- NEXTAUTH_SECRET, NEXTAUTH_URL
- DATABASE_URL (Supabase)
- STRIPE_PUBLIC_KEY, STRIPE_SECRET_KEY, STRIPE_WEBHOOK_SECRET
- OPENAI_API_KEY (or equivalent)
