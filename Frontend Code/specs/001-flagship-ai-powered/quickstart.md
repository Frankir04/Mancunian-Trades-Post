# Quickstart (Design Validation) — Flagship AI-Powered Traders Marketplace

1) Homeowner posts a job with location, trade, budget, urgency, and photos.
2) System returns a shortlist of traders with reasons; homeowner invites 2-5 to quote.
3) Traders review details and generate quotes with line items and validity.
4) Homeowner compares quotes via a clear summary and picks a trader.
5) After completion, homeowner submits a verified review with optional photos.
6) Trader sees pipeline metrics and follow-up suggestions; upgrades plan if limits hit.

API Contracts Traceability
- POST /jobs → Step 1
- GET /jobs/{jobId}/shortlist → Step 2
- POST /quotes → Step 3
- PATCH /quotes/{quoteId} → Step 3/4
- POST /reviews → Step 5
- GET /profiles/{traderId} → Supports discovery context
- POST /subscriptions → Plan gating and upgrades
