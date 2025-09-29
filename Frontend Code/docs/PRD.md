# Traders Marketplace — Product Requirements Document (PRD)

## 1. Product Vision
A UK-first, AI-powered marketplace that helps local tradespeople ("traders") promote themselves credibly and helps homeowners quickly find, trust, and book the right professional. We combine verified credentials, rich profiles, and AI assistance to reduce friction for both sides.

## 2. Target Users
- Homeowners: Need vetted traders, quick quotes, scheduling, and clear communication.
- Traders: Need high-intent leads, profile tools, scheduling, reviews, and business insights.

## 3. Core Value Props
- Trust-first discovery: verified badges, insurance/licence checks, and transparent reviews.
- AI-assisted matching: instant shortlist based on job details, urgency, budget, and location.
- Faster quoting: guided quote builder with scope and materials suggestions.
- Rich trader profiles: portfolio, before/after, guarantees, coverage map, response time.
- Conversion tooling: 1-click follow-up, reminders, and CRM-lite inbox.

## 4. Success Metrics (12 months)
- Homeowner NPS ≥ 50; Trader NPS ≥ 45.
- Quote-to-job conversion ≥ 30% for AI-matched jobs.
- CAC:LTV ≥ 1:5 for paid traders.
- Verified profile coverage ≥ 70% of active traders.

## 5. Scope — v0 (MVP)
- Public pages: Landing, Pricing, How it Works, About, Legal.
- Onboarding: Trader sign-up, Homeowner job request form.
- Listings: Search by trade, location, availability; profiles with images and reviews.
- Lead flow: Homeowner posts job → AI shortlist → messages → quote → booking.
- Payments: Stripe for subscriptions (traders) and optional deposit holds (homeowners).
- Admin: Basic moderation, verification dashboard, dispute triage.

## 6. Non-Goals (MVP)
- Complex dispute arbitration; native mobile apps; marketplace escrow; marketplace insurance underwriting.

## 7. Differentiation vs incumbents
- AI-first matching and quoting vs list-based directories.
- Verified trust signals (ID/insurance/trade body) integrated and visible.
- Transparent lead economics: no opaque credit packs; subscription tiers with clear limits.
- CRM-lite tools for traders: pipeline, reminders, templated messages.

## 8. Functional Requirements
- R1: Location-aware search with service radius and availability filters.
- R2: Job intake wizard capturing scope, budget, urgency, photos/videos.
- R3: AI shortlist generation with explainability.
- R4: Trader inbox with job pipeline (New, Quoted, Won, Lost).
- R5: Quote builder with line items, materials, VAT, validity date.
- R6: Review system with proof-of-work request (photo, invoice ref).
- R7: Verification pipeline (ID, insurance expiry tracking, trade body numbers).
- R8: Subscription plans integration (limits, AI features, badges).

## 9. Data Model (high-level)
- User { id, role: 'trader'|'homeowner', name, email, phone, address }
- TraderProfile { id, userId, trades[], bio, coverageRadiusKm, verificationStatus, badges[] }
- Job { id, homeownerId, location, trade, budgetRange, urgency, description, media[], status }
- Match { id, jobId, traderId, score, reasons[] }
- Quote { id, jobId, traderId, items[], total, vat, status }
- Review { id, jobId, reviewerId, rating, comment, media[], verified }
- Subscription { id, traderId, plan, status, renewAt, limits }

## 10. Constraints & Risks
- Verification data handling and GDPR compliance.
- Avoid bias in AI matching; provide explainability and opt-out.
- Fraud prevention for reviews and job posts.

## 11. Rollout
- Region-by-region pilot; invite-only for first 100 traders.
- Seed initial reviews via completed jobs from partners.

## 12. Open Questions
- Preferred initial region and trades? (e.g., Greater Manchester, top 10 trades)
- Identity verification vendor? (Yoti, Onfido, Stripe Identity)
- Hosting stack preference? (Vercel + Supabase recommended)
