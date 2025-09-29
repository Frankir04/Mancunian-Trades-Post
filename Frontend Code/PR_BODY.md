# Flagship AI marketplace: dashboards, plan gating, UX polish, green tests

## Summary
Introduces homeowners/traders pages, separate dashboards, subscription-based capabilities and monthly lead limits for traders, and UI polish. Homeowners are free; pricing clearly applies to tradespeople.

## Highlights
- Homeowners: `src/app/homeowners/page.tsx`, `src/app/homeowners/dashboard/page.tsx`
- Traders: `src/app/traders/page.tsx`, `src/app/traders/dashboard/page.tsx`
- Pricing: Clarified copy; trader-only plans; CTAs to dashboards
- UX: Typography, focus/hover states, card shadows, container width tweaks in `src/app/globals.css`

## Capabilities & Gating
- Library: `src/lib/subscriptions.ts` provides plan caps, in-memory persistence, and monthly usage tracking
- API endpoints:
  - `POST /api/subscriptions` → persist plan, return capabilities + allowance
  - `GET /api/capabilities/{traderId}` → subscription, caps, usage
  - `POST /api/leads/consume` → enforces monthly lead limits (429 if exceeded)
- Trader Dashboard: fetches caps, shows usage, disables over-limit actions and AI features if not covered by plan

## Core Refactors
- Validation: `src/lib/validation/job.ts` extracted schema for job creation
- Matching: `src/lib/matching.ts` centralizes scoring; shortlist route refactored

## Docs
- `docs/qa-checklist.md` added for manual verification

## Validation
- Tests: All green (8 suites, 9 tests)
- Lint: Clean
- Build: Successful production build

## Notes
- In-memory store for speed; can migrate to Prisma models
- Trader Dashboard uses a demo `traderId`; will switch to auth session when implemented

## Next Steps (follow-ups)
- Add auth + roles; hide trader-only links for homeowners
- Persist subscriptions/usage with Prisma
- Server-side guards for any future AI endpoints
- Pricing ribbons/feature ticks and hero “Post a Job” form
