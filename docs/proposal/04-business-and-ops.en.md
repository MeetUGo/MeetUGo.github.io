# 04 — Proposed business model and operations

> **Editorial note:** Translation of the uploaded archive. Pricing, revenue, CAC, LTV, infrastructure and staffing figures are rough hypotheses, not verified economics or commitments. Claims about consumer/organizer willingness to pay must be tested with real behavior in the target market. This document is not legal or tax advice.

## A. Business model: possible payers and revenue

### Principles proposed by the archive

1. **Do not assume attendees will pay just to find events.** The source draft generalizes from previous category attempts; test willingness to pay rather than treating this as a universal fact.
2. **Test organizer- and venue-side payers:** subscriptions, promoted placements or operating tools may fit their acquisition needs. The claimed US$5–15 acquisition budget per customer needs local validation.
3. **Design the payer hypothesis early, charge only after value is demonstrated.** The proposal favors a freemium core with optional organizer tools; it also cites Geneva as a warning. Neither the case study nor the timing proves a model for MeetUGo.
4. **Avoid a ticketing price war at first.** Begin as a social layer around event links; evaluate ticketing only if volume and payment economics justify it.

### Five monetization options compared in the source draft

| # | Option | Payer | Price assumption in the archive | Margin / complexity (proposal view) | Phase | Assessment to test |
|---|---|---|---|---|---|---|
| 1 | **Community / organizer subscription (freemium)** | Organizer | Free: one community and basic events. Pro: about NT$299/month or US$9.99 for more events, roster export, reminders, branded page and analytics. | Potentially high-margin SaaS, but requires recurring value outside event day (member operations, insight, CRM). | Main Phase 2 candidate | The archive compares this with Circle, Skool and Meetup prices. Do not infer price acceptance from competitor pricing; interview and test actual paid conversion. |
| 2 | **Promoted placement** | Venue, brand or organizer | About NT$500–1,500 per event per city (the source draft maps this to US$20–50). | High gross margin in theory; requires relevant reach and clear ad disclosure. | Phase 2–3 | Do not sell exposure before there is a real audience; protect community trust and control targeting. |
| 3 | **Ticket affiliate / referral** | Ticket provider | 8–15% of a completed referral, as proposed in the source draft. | Low operational cost only if a real affiliate program exists and tracking works. | Phase 3 | Verify partner availability, attribution terms, consumer disclosure and conversion before counting revenue. |
| 4 | **First-party ticketing take rate** | Organizer or buyer | 5–8%, with all-in price display proposed by the archive. | High complexity: payments, refunds, disputes, fraud, reconciliation, tax and support. | Phase 3+ only if there is volume | Explicitly deferred in the proposal; review local laws and provider availability first. |
| 5 | **Attendee / B2C Pro membership** | Attendee | No price assumption supplied. | No evidence supplied. | Not proposed | The archive rejects it based on its own research; treat that conclusion as a hypothesis, not a universal rule. |

### Illustrative revenue mix by phase

These are scenarios in the source draft, not forecasts:

| Phase | Possible revenue | Draft goal |
|---|---|---|
| Phase 1 (months 0–3) | None during validation | Test activation and retention |
| Phase 2 (months 3–6) | Organizer subscriptions: an assumed 10% conversion of 50 organizers gives 5 Pro accounts × NT$299 ≈ NT$1,495/month, plus limited promotion | Demonstrate a first recurring payer; validate whether conversion and price are realistic |
| Phase 3 (months 6–12) | Subscription + promotion + affiliate referrals | Aim for revenue that can cover baseline infrastructure and some part-time support; no volume model is supplied |

### Back-of-the-envelope unit economics in the archive

- **Acquisition:** organizers share events with existing members; the draft assumes this may make CAC close to zero. It excludes organizer sales time, incentives and member activation cost, so it needs measurement.
- **Costs:** the archive estimates US$0–20/month for a free infrastructure tier plus domain, then US$50–100/month on paid plans. Recheck current vendor prices, usage limits, region, tax and backups.
- **LTV:** assuming 5% monthly organizer churn yields an average 20-month lifetime and about NT$6,000 at NT$299/month, before fees and support. This is an illustrative formula, not observed retention or LTV.

## B. Operations: how to start

### Cold-start proposal

1. **Choose one wedge:** one city × one vertical, after interviews. Candidates in the archive include Taipei tech/design groups, Hanoi/Ho Chi Minh City expat communities and hiking groups. Do not open multiple cities before a repeatable loop exists.
2. **Start with organizers, without becoming organizer-only:** offer a better workflow than a group chat plus forms, while measuring whether ordinary members express intent, attend, return and start plans themselves.
3. **Manually seed the pilot:** invite 5–10 organizers and help them add existing event links. The archive proposes that a team could manually enter the first 100 events; this is a workload estimate, not a requirement.
4. **Let organizers distribute the member experience:** share an event page to existing LINE/Facebook groups; test a low-friction RSVP path. Do not gate sensitive attendee identity behind a dark pattern or disclose it without consent.

### Operating cadence suggested by the archive

| Role | Suggested capacity | Responsibilities |
|---|---|---|
| Founder | One full-time person in the draft | Organizer relationships and product decisions |
| Developer | One developer with AI assistance in the draft | Full stack; this does not guarantee the proposed schedule |
| Community operations | Part-time/volunteer early on | Seed and review communities, curate activities; later share work with paid organizers if appropriate |

### Suggested weekly rhythm

- **Monday:** review funnel—new communities, intent, attendance check-ins.
- **Wednesday:** two one-hour organizer interviews.
- **Friday:** ship a small iteration and share a human-curated “this week” selection. Automate ranking only after repeated manual work is understood.

### Growth loop hypothesized by the source draft

```text
Organizer posts a plan → shares it to an existing group → lightweight RSVP
→ interested member joins the community → sees the calendar → returns next week
→ organizers get useful attendance insight → some may stay or pay for tools
```

Each arrow is a hypothesis to measure. Do not treat an invite or RSVP as activation, attendance or retention without defining the event.

### Proposed Phase 1 dashboard

- **Activation:** sign-up → join community → first intent action.
- **Supply:** new events per week; organizers posting at least once per week.
- **Demand:** weekly calendar opens; intent-to-attendance conversion.
- **Retention:** D7/D30 member return; week-4 organizer retention.

Define denominator, time window, consent and event-quality rules before reporting a KPI.

## C. Risk register from the archive

| Risk | Draft severity | Proposed mitigation / open work |
|---|---|---|
| Two-sided cold start | High | Start with one city and a few organizers; validate member participation rather than simply seeding listings. |
| LINE / WhatsApp groups are the real alternative | High | Do not replace chat; test whether a calendar, intent roster and cross-community discovery solve a distinct problem. |
| Large event platforms respond or bundle features | Medium | Avoid competing on listing or ticketing; focus on a trusted-community workflow only if users value it. |
| Monetization comes too late | High | Interview potential payers during validation; do not ship paid placements before meaningful reach and disclosure controls. |
| Schedule/attendance privacy | Medium | Default to the most restrictive visibility; free/busy only, with explicit opt-in and revocation. The exact policy needs privacy review. |
| External-link parsing fails or violates terms | Medium | Use public data only when allowed; fall back to manual entry and honor source terms. |
| Personal-data compliance | Medium | Minimize collection; implement access controls and deletion/export flows; obtain local legal review. |
| Solo-project burnout | Medium | Time-box the experiment and use stop/change gates; the proposed eight-week MVP is not a delivery guarantee. |

## D. Compliance notes in the source draft

- For Taiwan or Vietnam, the archive proposes clear collection-purpose notices, account/data deletion and export. Applicable requirements depend on the actual jurisdiction and data flows; seek local counsel.
- If subscriptions are tested, payment options such as Stripe, Lemon Squeezy or Paddle need a country-by-country availability, tax and terms review. Do not assume any provider can collect locally.
- If ticketing is introduced later, the archive favors clear all-in pricing. This is a product recommendation, not legal advice; check the rules in each market.
