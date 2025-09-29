# Manual QA Checklist

- Navigation
  - [ ] Header links: Home, For Traders, Pricing
  - [ ] Footer links: Privacy, Terms
- Pages
  - [ ] Home loads hero, steps, featured, testimonials, CTA
  - [ ] Traders page shows benefits and CTAs
  - [ ] Pricing page shows 3 plans with highlight state
- API
  - [ ] GET /api/health returns { status: 'ok' }
  - [ ] POST /api/jobs accepts valid payload, rejects invalid
  - [ ] GET /api/jobs/{id}/shortlist returns matches with reasons
  - [ ] POST/PATCH quotes endpoints respond per contract
- Performance/UX
  - [ ] Buttons have hover/focus, cards have subtle shadows
  - [ ] Responsive layout at 360px, 768px, 1024px
- Security
  - [ ] Rate limiting active in production
  - [ ] No secrets checked into repo
