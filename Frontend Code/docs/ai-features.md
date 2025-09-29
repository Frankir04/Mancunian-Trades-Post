# AI Feature Set

## Matching & Discovery
- AI Shortlist: Rank traders to a job using trade, location, availability, past performance, and stated preferences; show reasons.
- Bias safeguards: Exclude sensitive attributes; rotate exposure for newcomers with quality signals.

## Quoting & Scoping
- Quote Builder+: Generate line items, materials, labour hours, risk flags, and suggested questions to clarify scope.
- Price Guidance: Benchmark against regional data and historical wins; surface ranges, not absolutes.

## Profile & Growth
- Profile Assistant: Rewrite bios and service descriptions for clarity and SEO; suggest portfolio curation.
- Auto Follow-ups: Timed nudges and personalised messages across the pipeline.

## Homeowner Experience
- Job Intake Coach: Suggest missing details; prompt for photos/videos; estimate time windows.
- Explainers: Summarise trader profiles and quotes in plain language.

## Safety & Compliance
- Moderation: Flag suspicious jobs/reviews; detect duplicate/spam.
- Explainability: Show why matches were recommended; allow opt-out.

## Implementation Notes
- Start with LLM prompts + rule-based filters; add embeddings for semantic search.
- Use server-side functions to protect API keys; store minimal PII.
- Capture feedback loops: thumbs up/down on suggestions and match quality.

## Tier Mapping
- Starter: none
- Pro: Job summaries, suggested responses
- Elite AI: All features incl. matching boost, quote builder+, profile assistant, insights
