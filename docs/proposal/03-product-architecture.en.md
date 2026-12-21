# 03 — Proposed product architecture: MeetUGo 2.0

> **Editorial note:** Translation of the uploaded proposal. Every role, workflow, feature, metric, vendor and phase below is a proposal to evaluate—not a committed specification. The Next.js/Vercel/Supabase stack is an option, not a deployed system. Any data-access design, especially unauthenticated RSVP pages and roster visibility, requires a security and privacy review before implementation.

## 1. Positioning

> **A community-first social calendar**
> The communities you join shape your schedule; beside an event, you can see who in those communities may want to go with you—only under privacy and consent rules that still need to be designed and tested.

### What the proposal says MeetUGo is not

| Not this | Rationale in the source draft |
|---|---|
| A generic event-listing site | Listings are a mature category; the archive cites a claim that discovery accounts for only a quarter of Eventbrite ticket sales. This figure needs verification. |
| Another Luma | Event pages and RSVP are established patterns; competing feature-for-feature would be difficult. |
| A friend-scheduling app alone (e.g. Howbout) | Friend calendars can prove scheduling needs, but the proposal sees less community discovery. Recheck current product scope. |
| A full-featured chat app | Existing group chats may already serve conversation; the proposal would make chat secondary to plans. |

### What the proposal aims to be

1. **Community as the discovery unit:** membership determines which plans a person sees, instead of a universal event catalogue.
2. **Opt-in intent as a social signal:** members can express interest or a commitment and, if they choose, form a small group to go together.
3. **A calendar as the container:** combine the member’s own RSVP, permissioned plans from friends and community events to create a repeat-use reason.

These are product hypotheses; the proposed visibility model should be user-tested before treating intent as public by default.

## 2. Users and core journeys

| Role | Journey sketched in the archive |
|---|---|
| **Attendee “Jen”** | Joins three communities → opens a weekly view and sees five community events → taps “interested” → sees aggregate intent and, where consent permits, familiar people → joins a small “going together” group → may be more likely to attend. The attendance effect is a hypothesis. |
| **Organizer “Max”** | Adds a Luma/Eventbrite link or creates an event → shares it with the community → sees opt-in intent → sends a reminder → reviews attendance. Each step needs permission, data-source and organizer-role rules. |
| **Venue / brand** (later phase) | Buys a clearly disclosed placement for a particular city/community. Relevance, labeling and member consent must be tested. |

**Wedge hypothesis for Phase 0:** one city × one interest area. Candidates in the source draft include Taipei design/tech communities, Hanoi or Ho Chi Minh City expat communities, and hiking groups. No market is selected yet.

## 3. Proposed four-tab information architecture

```text
┌───────────────────────────────────────────────────────┐
│ 1. Calendar              2. Communities                │
│    Week/month view           Joined + suggested circles│
│    Community events          Members / plans / updates  │
│    + shared plans                                         │
│                                                         │
│ 3. Discover              4. Profile                    │
│    Only relevant circles     Schedule / invite / alerts │
│    + local plans              Organizer tools (later)   │
└───────────────────────────────────────────────────────┘
```

The archive says each event card should surface three signals: **community name · number interested (with avatars) · number of the viewer’s friends**. This needs a consent/visibility policy and an aggregate-only fallback before implementation.

## 4. Feature priorities in the source proposal

### MVP / Phase 1 (roughly 6–8 weeks in the draft)

| Feature | Proposed behavior | Reason given in the archive |
|---|---|---|
| F1 — Sign-in | Email or phone OTP; possibly Supabase Auth. | Reduce login friction. |
| F2 — Communities | Create/join by invite link or code; member list and organizer/member roles. | Turn the legacy `user.type=community` idea into a first-class object. |
| F3 — Events | Create an event or paste a Luma/Eventbrite/Google link; attempt to prefill title/time/place from public structured data, with manual fallback. | Link out for ticketing rather than competing on checkout. Check source terms and privacy before parsing. |
| F4 — RSVP intent | `interested / going / attended / declined`, capacity limits and a share page. | Revisit legacy `maxRSVPs`; the draft proposes a no-account RSVP page. Roster visibility needs careful design. |
| F5 — “Who’s interested?” | Show opt-in community intent; friend markers only where both parties’ settings permit. | Proposed differentiator. |
| F6 — Social calendar | Weekly view of the user’s RSVP, permissioned friends’ plans and community events; optional `.ics` export/subscription. | Reuse the old Calendar concept. |
| F7 — Sharing | Share community/event links through LINE or WhatsApp; allow a lightweight landing page. | Reduce friction. Do not expose a member list to an unauthenticated visitor by default. |
| F8 — Notifications | Web Push reminders and “someone joined” updates, subject to explicit notification settings. | Support attendance and repeat use. |

### Phase 2 (months 2–4 in the draft)

- **Small “go together” groups (Squads):** form a small group from interested members; simple in-app messages or a deep link back to an existing chat.
- Optional free/busy overlays for friends, off by default and without exposing calendar event details.
- Organizer tools for intent export, reminders and attendance summaries; export permissions need review.
- Community updates or post-event recaps.
- Begin testing organizer freemium and clearly labeled promoted placements only after a payer and value are identified.

### Phase 3 (month 4–6+, in the draft)

- Consider a native app (e.g. Expo) only if the PWA meets agreed retention/accessibility gates.
- Evaluate ticketing only after meaningful volume, payment/refund/support costs and local regulatory requirements are known.
- Test venue/brand partnerships or affiliate referrals with transparent disclosure.
- Consider AI suggestions only after reliable, consented preference data exists; do not infer sensitive traits.

### Explicitly out of scope for V1

A universal event search engine; crawling the whole web; building ticket checkout; voice/video chat; NFTs or tokens.

## 5. Proposed system architecture (not a deployment commitment)

Diagram: [system architecture SVG](../../prototype/wireframes/architecture.en.svg).

```text
Client
  ├─ PWA (proposed: Next.js on Vercel)
  ├─ Shared event page (e.g. /event/:id; access policy TBD)
  └─ Native app only in a later phase, if justified

Application layer (proposal: Vercel)
  ├─ Next.js App Router
  ├─ Server/Edge functions: event-link import, reminders, calendar feed
  └─ Web Push (VAPID)

Data layer (proposal: Supabase)
  ├─ Auth: OTP / OAuth
  ├─ PostgreSQL + Row Level Security (RLS)
  ├─ Realtime: update aggregate intent counts
  ├─ Storage: avatars / event covers
  └─ Scheduled jobs

External services to evaluate
  ├─ Public event-link parsing (only where permitted)
  ├─ LINE / WhatsApp share links
  ├─ Google Calendar export/subscription (later)
  └─ Payment provider (only after geography and payer are known)
```

**Why the archive proposes this stack:** managed hosting, relational queries and database RLS may suit a small team. This does not confirm that current free tiers are adequate, that either service has been configured, or that the combination meets local compliance and availability needs. Compare alternatives and current vendor terms before adoption.

**Alternatives named in the source draft:** native Expo first (considered slower before validation); Firebase (the proposal prefers relational queries); self-hosted Rails/Django (more operations); continuing KeystoneJS (not recommended). These are opinions to evaluate, not benchmark results.

## 6. Illustrative PostgreSQL data model

The source draft sketches the following tables; schema, constraints and retention rules are not production-ready:

```sql
profiles(id, display_name, avatar_url, bio, is_organizer, created_at)

communities(id, slug, name, description, city, vertical,
            join_policy[open|code|approval], created_by)
community_members(community_id, user_id, role[organizer|member], joined_at)
  -- PK: (community_id, user_id)

events(id, community_id, title, description, starts_at, ends_at, location,
       cover_url, capacity, source[native|imported], source_url,
       status[draft|published|cancelled], created_by)
  -- Imported events keep the original ticket link; MeetUGo does not process payment in V1.

event_intents(event_id, user_id,
              status[interested|going|attended|declined],
              visibility[community|friends|private], updated_at)
  -- PK: (event_id, user_id); counts should be derived from authorized rows.

squads(id, event_id, name, created_by, created_at)
squad_members(squad_id, user_id, joined_at)
squad_messages(id, squad_id, user_id, body, created_at) -- later phase

calendar_entries(id, user_id, kind[plan|event|busy], event_id nullable,
                 title, starts_at, ends_at, visibility[public|friends|private])
  -- “busy” sync should store only the minimum necessary availability data.

notifications(id, user_id, type, payload, read_at)
```

### RLS and sharing cautions

- Community membership may determine access to community-only events, but policies must account for removed members, blocked users, organizers and public plans.
- A member should normally write only their own `event_intents` row. Decide separately whether others can see identity, aggregate count, friend relationship or nothing.
- Friends-only calendar rows require a defined, mutual friendship model and revocation behavior; the archive sketch does not include a `friendships` table.
- The source draft mentions a server-side, read-only view for unauthenticated share pages. **Never put a Supabase service-role key in browser code.** Any privileged server function/view must expose only the minimum fields, enforce capacity and rate limits, resist enumeration and be independently security-reviewed. Consider a tokenized, revocable RSVP link instead.
- Define deletion, retention, consent withdrawal and incident-handling processes before collecting real attendance/social-graph data.

### Mapping from legacy model to proposal

| Legacy concept | Proposed concept |
|---|---|
| `Calendar.class=Event/Private…` | `calendar_entries.kind` + `visibility` |
| RSVP plus `Calendar.attending` | One `event_intents` source of truth |
| `Event.follower` | Community membership may cover an initial use case; event follows can wait |
| `User.friends` | Explicit, mutual `friendships` relation if the product validates the need |
| Editorial `Discover` | A community-scoped discovery feed, if validated |
| `ticketLink` | `events.source_url`; import a reference, not checkout |

## 7. Proposed success metrics (not industry benchmarks)

The archive suggests these 90-day targets. They are **hypotheses**, not validated norms or commitments:

| Metric | Draft target |
|---|---|
| Wedge communities | At least 5 active communities, each with at least one new event per week |
| Activation | 40% of new users join at least one community and express intent within 7 days |
| Intent → attendance | At least 50% attendance for events with 3+ interested members |
| Return use | 30% weekly retention, defined as opening the calendar |
| Organizer retention | At least 60% of organizers still post weekly after 4 weeks |

If a pilot misses targets, interview participants and change or stop the test rather than adding features by default. Agree on event definitions and sample sizes before interpreting the numbers.
