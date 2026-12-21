# MeetUGo technical product architecture (candidate)

**Version:** 20 Dec 2026 | **Status:** concept architecture; no product build has started.
The goal is not to pick a framework first. It is to define the behavior, data boundaries, and MVP scope that would need validation.

## 1. Architecture principles

1. **Web/PWA first; native apps later.** Plans should be easy to share via event links, LINE/WhatsApp/Telegram, or QR code. New members should not have to install an app before they can participate.
2. **One event source can connect to many community plans.** The event site remains the source for ticketing/original information. MeetUGo stores a link and only the minimum metadata, then creates separate community plans and intent records rather than duplicating ticket inventory.
3. **Use a modular monolith, not microservices.** An MVP will not have the traffic or team to justify distributed services; permissions, reliable RSVP state, and operator tools matter more.
4. **Use explicit rules before AI matching.** Start with community, date, area, capacity, and intent status. Consider personalization only after enough data and a precise use case exist.
5. **Default to privacy.** Do not require a complete personal calendar, live GPS, contacts, or precise location; ask users to choose what they share.

## 2. Product/service boundary

```mermaid
flowchart LR
  A[External event link] --> P[MeetUGo community plan]
  M[Member-started micro-plan] --> P
  C[Community and roles] --> P
  I[Attendance intent] --> P
  P --> K[Community calendar]
  P --> N[Essential notifications]
  P --> O[Host/operator console]
  K --> T[Original event or ticket site]
  K --> A2[Attendance confirmation and next plan]
  A2 --> P
```

- **`SourceEvent`:** minimum metadata about a third-party event/place (title, time, area, source URL, ticket URL). Version one uses a member/host-pasted link, not a scraper; external details may change.
- **`Plan`:** the social unit in MeetUGo. It may reference one external source, or be fully created by a community member. It contains an author, community, time, meeting details, capacity, cost note, visibility, and state.
- **`PlanIntent`:** one user’s current state for one plan; a user can have only one current record per plan.
- **`Attendance`:** minimal post-event confirmation by the attendee or an authorized host; device GPS is not a substitute.

## 3. Suggested user and data model

| Entity | Minimum fields/relationships | Privacy/consistency rules |
|---|---|---|
| `User` | ID, display name, language, timezone, optional photo, account status, notification preferences | Photo/real-name identity is not a public requirement; no automatic contact sync. |
| `Community` | Name, description, area, activity type, rules, visibility, status | Public, request-to-join, or invite-only; explicit admins. |
| `Membership` | community_id, user_id, role, status, joined_at | Unique `(community_id, user_id)`; revoke access immediately on exit. |
| `SourceEvent` | External URL, source platform, title, start time, area, last_checked_at | Store only what is needed; respect source terms; do not scrape private pages or copy unnecessary content/media. |
| `Plan` | Author, community_id, optional source_event_id, time, area/meeting point, capacity, visibility, state | One source event can support multiple separate community plans; plan and ticket are not the same record. |
| `PlanIntent` | plan_id, user_id, status, visibility, updated_at | Unique `(plan_id, user_id)`; e.g. `saved / looking_for_company / going / cancelled / waitlisted`. |
| `Attendance` | plan_id, user_id, confirmed_by, timestamp | At most one active attendance confirmation per plan/user; retain change history. |
| `SafetyReport` / `Block` | Reporter, subject, plan, type, status, resolution | Authorized operators only; define retention and escalation. |
| `NotificationOutbox` | Recipient, event type, scheduled_at, delivery state | Reliable retries; deduplicate; cancel/unsubscribe support. |
| `Subscription` / `Payment` | Paid community, service, amount, currency, status | **Defer** until market, payment provider, refunds/tax, and contracts are reviewed. |

### Important state semantics

- `saved` is a private bookmark; never expose it to a community by default.
- `looking_for_company` is opt-in visibility to a selected community; it is not an RSVP.
- `going` is an explicit commitment; it can have capacity, waitlist, cancellation deadline, and notifications.
- `external_ticket_required` and optional `ticket_confirmed_by_user` do not mean MeetUGo sells or validates a ticket.
- Attendance lists are visible only to authorized plan/community members; users can withdraw visibility, and event changes retain the minimum audit trail.

## 4. MVP technical shape

### Interface

- Mobile-first responsive Web/PWA: This Week, Communities, Start a Plan, Calendar, Profile/Settings.
- Share sheet/copy link/QR can be the main acquisition path; an external event page has a clear “return to original site to book” link.
- No real-time chat in the first version. Use structured plan information, essential Q&A, and an external group invite. If chat is added, moderation ownership/reporting must be defined first.

### Backend and data

- TypeScript web application + PostgreSQL, initially within one service boundary; the API and operator console share the same authorization rules.
- Supabase (Postgres/Auth/Storage/RLS) + Vercel may be evaluated as a hosting option, not a commitment. Validate regional data processing, cost, backups, permission tests, monitoring, portability, and terms.
- Use database uniqueness, transactions, and a status machine for RSVP/capacity, avoiding the legacy `Calendar`/`RSVP` dual-source count inconsistency. [R13]
- Use an outbox/job-queue pattern for notifications so an RSVP does not fail when email/push delivery has an outage; operators can inspect retries/failures.
- Start with allow-listed/manual external event fields, not arbitrary server-side URL fetching. If Open Graph previews are added later, mitigate SSRF, redirects, and malicious resources.

### Minimal analytics (minimize personal data)

Suggested events: `plan_created`, `intent_saved`, `intent_looking_for_company`, `intent_going`, `plan_filled`, `attendance_confirmed`, `plan_repeated`, `safety_report_opened`. Record counts, source, and workflow state only; avoid sending names, private schedules, precise location, or full chat text into analytics systems.

## 5. Permissions and safety

- Check membership/plan participation in both API and database layers; hiding a button in the front end is not authorization.
- Separate public content, community member records, private saves, intent, and operator incident logs. Reveal only fields required for the user’s task.
- Add rate limits and abuse controls to sign-in, plan creation, invites, and RSVPs; preserve an auditable action history.
- Define block, content removal, event cancellation, report SLA, appeals/restoration, and data export/deletion flows.
- Use recognizable community hosts and public venues for confidence; identity verification is not a cure-all and adds sensitive data and operating cost.
- If Vietnam is a target market, review Law 91/2025/QH15 (effective 2026) and cross-border data flows. If hosting, support, or analytics is outside Vietnam, determine whether that is a regulated cross-border transfer before selecting vendors. [R10]

## 6. Deliver in stages, not as a complete app

| Stage | Build | Success condition |
|---|---|---|
| 0. Static research prototype (now) | Bilingual strategy pages, clickable UI mock, no database/login | Founders agree on the hypothesis and validation questions |
| 1. Concierge (4–6 weeks) | Form/simple page, manual curation, existing chat, attendance sheet | Prove formation, attendance, 30-day repeat, and at least one payment signal |
| 2. Web/PWA MVP (~6–8 week planning estimate) | Accounts, community membership, source links, plans, intent, calendar, notifications, admin/reporting | The same manual process repeats and consumes time; permissions/safety are documented |
| 3. Payments/partnerships (reassess) | Choose one: community subscription, ticket/booking, or sponsored experience; local payment integration | Repeatable paid behavior, acceptable margin, local compliance review |
| 4. Native apps/recommendations (later) | Push, deeper integrations, attendance quality, recommendations | Web/PWA has stable retention and enough compliant data |

Timing is a planning assumption, not a commitment; rescope based on team size and operating capacity.

## 7. Legacy-code disposition

- Treat `SweetVinegar/MeetUGo` as product history and a source of requirements, not as a deployment base for KeystoneJS 4 beta, its MongoDB schema, or static assets.
- Do not import legacy members, contacts, calendars, RSVPs, or photos without confirming consent, purpose, retention, source rights, and data quality.
- If historical data is useful, extract only the minimum de-identified and verifiable statistics after privacy/access review; do not use old beta traffic as a baseline for the new product.
- The interactive prototype in this repository is a static front-end mock. It has no backend, real accounts, database, payment, push, or API.
