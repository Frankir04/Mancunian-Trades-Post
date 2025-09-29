# Contract Test Stubs (Failing by Design)

These tests describe expected API behavior from `openapi.yaml`. They should fail until the implementation is done.

## Jobs
- POST /jobs returns 201 and a Job with id, status=Open, createdAt.
- GET /jobs/{id}/shortlist returns matches array with score in [0,1] and non-empty reasons.

## Quotes
- POST /quotes calculates subtotal, tax, total; returns 201 with status=Sent or Draft per rules.
- PATCH /quotes/{id} allows updating status only to allowed transitions.

## Reviews
- POST /reviews requires rating 1–5 and verified job linkage.

## Profiles
- GET /profiles/{traderId} returns public profile fields with verificationStatus and ratings.

## Subscriptions
- POST /subscriptions upserts plan and status, returns allowance consistent with plan.

## Webhooks
- POST /webhooks/stripe validates event signature (to be defined) and returns 200.
