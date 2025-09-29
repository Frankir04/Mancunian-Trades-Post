# Phase 1 Data Model — Flagship AI-Powered Traders Marketplace

## Entities & Relationships (from spec)
- User (homeowner | trader)
- Trader Profile (1:1 User)
- Job (N:1 Homeowner/User)
- Match (N:1 Job, N:1 Trader/User)
- Quote (N:1 Job, N:1 Trader/User)
- Review (N:1 Job, N:1 Homeowner/User)
- Subscription (1:1 Trader/User)

## Notes
- Jobs store scope, budget range, urgency, media.
- Matches store score and human-readable reasons.
- Quotes contain line items, totals, validity.
- Reviews linked to completed jobs with verified indicator.
- Subscriptions capture plan, status, allowances.

## Fields (indicative)
- User: id, role, name, email, phone (opt-in), createdAt
- TraderProfile: id, userId, trades[], bio, coverageRadiusKm, serviceAreas[], verificationStatus, badges[], avgRating, reviewCount, responseTimeSLO
- Job: id, homeownerId, trade, description, address, geoPoint, budgetRange, urgency, media[], status (Draft|Open|Shortlisted|Awarded|Completed|Cancelled), createdAt
- Match: id, jobId, traderId, score (0–1), reasons[], createdAt
- Quote: id, jobId, traderId, items[{desc, qty, unitPrice}], subtotal, tax, total, currency, validityDate, notes, status (Draft|Sent|Accepted|Declined|Expired), createdAt
- Review: id, jobId, reviewerId, rating (1–5), comment, media[], verified (bool), createdAt
- Subscription: id, traderId, plan (Starter|Pro|Elite), status (Active|PastDue|Canceled|Trialing), renewAt, leadAllowanceMonthly, createdAt

## Validation Highlights
- Emails must be unique and verified for critical actions (quotes, reviews).
- Trades must be from a controlled list (e.g., plumbing, electrical, etc.).
- Coverage radius must be within reasonable bounds (e.g., 1–100 km).
- Budget range must be non-negative with min ≤ max.
- Review rating must be integer 1–5 and linked to a completed job.
- Quote totals must equal line items + tax; validityDate must be in the future when sending.
- Subscription allowances reset monthly and decrement only when full job details are revealed.
