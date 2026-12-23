# 05 — Proposed roadmap and rough cost ranges

> **Editorial note:** Translation of a planning estimate from the uploaded archive. This is not a delivery commitment, budget approval or vendor quote. Team capacity, current service prices, geography, payment access, legal review and user evidence may materially change the schedule and cost. See the [product architecture](03-product-architecture.en.md) and [business/operations proposal](04-business-and-ops.en.md).

**Planning premise in the source draft:** one developer using AI-assisted tools; Next.js on Vercel + Supabase; a PWA first. These are options, not a selected or configured stack.

---

## Phase 0 — Validate the problem (2 weeks; no product code)

| Activity | Output proposed by the archive |
|---|---|
| Interview 5 organizers (community hosts / event starters) | Check whether member intent, roster management or reminders are a real pain. |
| Interview 5 attendees | Ask whether knowing who is interested changes a real decision to attend. Use recent behavior, not hypothetical app reactions. |
| Choose one wedge: one city × one vertical | A focused statement, e.g. “for ___ community in ___, help members ___.” |
| Publish a one-page landing page and an opt-in interest form | The archive suggests 30 email sign-ups as a continue signal; this is a rough threshold, not a market benchmark. Handle personal data with consent and a deletion path. |
| Try Luma, Howbout and Partiful hands-on for three days each | Compare live workflows and update the feature list. Verify current features and terms. |

**Go / no-go gate proposed by the source:** proceed if at least 3 organizers say they would use a solution because they need an intent/attendee list; otherwise revise the wedge, with at most two iterations. Verbal enthusiasm alone is weak evidence—seek a pilot commitment or observed behavior as well.

## Phase 1 — MVP (roughly 6–8 weeks in the draft)

| Week | Work proposed in the archive |
|---|---|
| W1 | Create backend project, schema and access policies; OTP auth; application skeleton and deployment pipeline. Run a threat-model review before any real data. |
| W2 | Communities: create/join, members, roles and shareable community links. |
| W3 | Create/edit/publish events; test permitted public-link parsing with manual fallback. |
| W4 | RSVP intent, capacity handling and a privacy-reviewed share page. |
| W5 | “Who’s interested?” view with consent controls; weekly social calendar. |
| W6 | Web Push and `.ics`/calendar subscription only if privacy, unsubscribe and platform behavior are understood. |
| W7 | Minimal organizer tools (event management, export permissions), polish and bug bash. |
| W8 | Pilot with about five wedge communities; the archive proposes manually seeding 100 events, but actual supply should follow observed demand and team capacity. |

### 90-day MVP gates in the source draft

The archive points to the proposed targets in [document 03](03-product-architecture.en.md): 5 active communities, 40% activation, 50% attendance among events with 3+ interested members, 30% weekly calendar-open retention and 60% week-4 organizer retention. These targets need explicit definitions and a viable sample size before use.

**Stop/change rule suggested by the archive:** if two or more metrics miss after 90 days, stop adding features and return to interviews; if three or more miss, consider pausing or changing direction. Do not use a small, underpowered sample to declare a market failure.

## Phase 2 — Social loop and first revenue tests (months 2–4 in the draft)

| Timing | Product experiment | Possible payer test |
|---|---|---|
| Month 2 | Small “go together” group and simple messages; optional friend availability with sharing off by default. | Interview 10 organizers to test the proposed NT$299 Pro price; a stated preference is not a purchase. |
| Month 3 | Organizer tools: reminders, attendance summaries and member/CRM workflows. | Run a paid pilot only if the payer, outcome and support cost are understood. |
| Month 4 | Community-based discovery ranking; one clearly labeled promoted placement test with a venue. | Test one subscription and one placement; disclose sponsorship and compare repeat attendance/trust. |

No monetization feature should expose a roster or weaken privacy to make a metric look better.

## Phase 3 — Expand only after the first wedge works (month 4–6+ in the draft)

- Add a second city or vertical only after the first wedge meets its agreed retention, attendance, safety and operating-cost gates.
- Consider a native app if PWA users show sustained weekly use (the archive gives >40% as a possible threshold) and the web platform creates a specific limitation.
- Evaluate affiliate or first-party ticketing only after a meaningful volume threshold (the archive suggests 500 intent actions/month), with verified partner terms and full payment/refund/tax/support costs.
- Test AI assistance only when users understand and control what data informs recommendations.
- Explore venue partnerships and sponsored community plans with clear labeling and opt-out controls.

## Rough cost model in the source archive

| Item | Phase 0–1 | Phase 2 | Phase 3 |
|---|---:|---:|---:|
| Infrastructure | The archive assumes US$0 on free service tiers plus about US$15/year for a domain. | About US$0–50/month, depending on paid tiers and usage. | About US$100–200/month, depending on scale and services. |
| Labor | One person for eight weeks, with AI assistance. | One person continuing plus part-time operations. | Add part-time capacity if revenue and workload justify it. |
| Marketing | US$0 in the draft, relying on organizer distribution. | Event/venue partnerships. | Small promotion budget; the archive estimates NT$5K–10K/month. |
| Total cash | Draft says **under NT$1,000**. | Draft says **under NT$3,000/month**. | Intended to be supported by revenue. |

These figures omit or may underestimate labor opportunity cost, payment and tax fees, legal/security review, moderation, accessibility, backups, analytics, support, refunds and vendor usage overages. Obtain current quotes and build a realistic budget before relying on them.

## Milestones sketched in the archive

```text
M0             M1                 M2                 M3              M4              M6+
Phase 0        MVP pilot          Squads /           Subscription    Promoted        Second wedge /
interviews     ~5 communities     availability       test            placement       native app /
Go / no-go     initial supply     experiment         first payer     test            ticketing review
```

The dates are sequencing suggestions; move or cancel phases based on evidence.

## Immediate next actions proposed by the archive

1. Read documents 01–04 and decide whether to run Phase 0.
2. List five organizers to interview.
3. Choose a candidate city × vertical wedge to test—not to assume as the final market.
4. If the test passes, evaluate a backend project only after data protection, access policies and vendor costs are reviewed.
