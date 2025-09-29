# Phase 0 Research — Flagship AI-Powered Traders Marketplace

## Decisions (with rationale and alternatives)

### Accounts & Authentication
- Decision: Passwordless email (magic link) as primary; optional Google/Apple social sign-in. Role selection (homeowner/trader) post-auth with guided onboarding.
- Rationale: Lowest friction for both sides; reduces password support burden; social sign-in optional for convenience.
- Alternatives: Username/password (higher friction, security overhead); phone-based OTP (adds SMS cost, potential delivery issues).

### Subscriptions & Billing
- Decision: Transparent subscription plans (Starter £0, Pro £39, Elite AI £99) with clear lead allowances; Stripe Billing for checkout, billing portal, and webhooks. Feature gating via plan checks; leads counted when full job details are revealed.
- Rationale: Avoids credit-pack opacity; Stripe is standard, reliable, and supports future add-ons and regional tax handling.
- Alternatives: Pay-per-lead credits (opaque, disliked by traders); invoicing/manual billing (poor UX, scaling issues).

### Data Store
- Decision: Relational database with Postgres (hosted) for strong relational integrity and geo queries; JSONB for flexible fields (e.g., quote line items). 
- Rationale: Fits entities (jobs, matches, quotes, reviews) and relationships; robust indexing for search; JSONB for semi-structured data.
- Alternatives: Document DB (flexible but weaker relational integrity); MySQL (adequate but Postgres has better JSON/geo features).

### Media Storage
- Decision: Object storage with CDN (e.g., S3-compatible or Supabase Storage) using signed URLs; image transformations for thumbnails.
- Rationale: Cost-effective, secure delivery; avoids serving media from app servers; supports privacy.
- Alternatives: Local storage (not scalable), third-party gallery services (less control).

### Identity & Insurance Verification
- Decision: Third-party identity verification (e.g., Stripe Identity or Onfido) + manual insurance document upload with expiry tracking and reminders.
- Rationale: Trust and safety as differentiator; established vendors reduce fraud; insurance expiry critical.
- Alternatives: Manual ID checks (slow, error-prone), no verification (erodes trust).

### AI Features
- Decision: Hybrid approach — rule-based filters + vector search for candidate retrieval; LLM for explanations, quote suggestions, and profile coaching; thumbs up/down feedback loop.
- Rationale: Balances precision and explainability; incremental improvements from feedback; aligns with transparency goals.
- Alternatives: Pure LLM matching (unstable, opaque); rules-only (rigid, less powerful).

### Moderation & Safety
- Decision: Automated heuristics to flag spam/suspicious jobs and reviews; manual moderation queue; rate limiting on job posts and messages.
- Rationale: Maintain quality, prevent abuse, protect traders’ time.
- Alternatives: Manual-only moderation (doesn’t scale), no moderation (quality collapse).

### Performance Targets
- Decision: Shortlist generation perceived < 2s (p95 < 3s); quote generation suggestions < 2s; notifications delivery within 60s typical.
- Rationale: Responsiveness drives conversion and trust.
- Alternatives: Slower targets risk abandonment.

### Initial Region Scope
- Decision: Pilot Greater Manchester with top 8-10 trades (e.g., plumbing, electrical, joinery, roofing, heating, landscaping, painting, general building).
- Rationale: Focused launch enables quality control and density of matches.
- Alternatives: Nationwide launch (dilutes quality and ops), single-trade pilot (too narrow for marketplace effects).

## Consolidated Guidance
- Lead counting: A lead is counted when a trader can view full job details and contact the homeowner.
- Explainability: Always show reasons for matches (skills, proximity, availability, ratings), never expose sensitive attributes.
- Fair exposure: Rotate newcomers with quality signals to avoid cold-start bias.

## Alternatives Considered (summary)
- Credit-based monetization → rejected for opacity/poor sentiment.
- Document DB → rejected due to relationships and search complexity.
- Pure LLM matching → rejected for lack of determinism and explainability.

## Open Risks
- AI hallucinations in explanations or quotes → mitigated by guardrails and clear disclaimers.
- Fraudulent reviews → mitigated by verified-job linkage and moderation.
- Verification UX friction → mitigated by progressive prompts and clear value (badges, placement).

