# 01 — Legacy analysis: MeetUGo (2018–2020)

> **Editorial note:** Translation of the user-supplied proposal archive. This is a static, partial code review—not a runtime, security or full historical business audit. Product-failure explanations below are hypotheses, not established causes. See the [strategy review](../strategy.en.md) and [source register](../research-sources.md).

Source cited in the archive: [SweetVinegar/MeetUGo](https://github.com/SweetVinegar/MeetUGo). The archive records a last commit of 26 May 2020, eight commits and two branches.

---

## 1. Technology stack

| Layer | Technology | Archive’s 2026 assessment |
|---|---|---|
| Framework | KeystoneJS `4.0.0-beta.5` | The source draft says this beta-era stack is no longer maintained and should not be reused as-is; verify the current project status before making a migration decision. |
| Database | MongoDB (Mongoose bundled through Keystone) | Usable in principle, but tightly coupled to the legacy application. |
| Templates | Pug `2.0.0-beta11` | Server-rendered pages; the archive finds no SPA or native mobile client. |
| File storage | AWS S3 (`keystone-storage-adapter-s3`) | The storage service may still exist; the old integration and credentials/configuration need review. |
| Email | Nodemailer family | Existing versions and integrations need review. |
| Deployment | `Procfile` (Heroku-style) + `.env` | The old hosting assumptions should not be carried forward without checking current plans and configuration. |
| Code quality | ESLint (`eslint-config-keystone`) | Present in the archived project. |

**Recommendation in the source draft:** treat the old stack as a specification to learn from, not a foundation to extend. The domain model and product ideas are more useful than the framework choice.

## 2. Repository layout

```text
MeetUGo/
├── keystone.js        # Registers lists, routes, navigation and updates
├── models/            # Data models
├── routes/
│   ├── index.js       # Route registration
│   ├── middleware.js  # Auth, localization and navigation
│   ├── emails.js
│   └── views/         # Page controllers
│       ├── auth/ calendar/ discovers/ session/ setting/
│       ├── blog.js contact*.js post.js picture.js rsvp.js
│       └── test.js test2.js test3.js  # Test pages in production routes
├── templates/         # Pug templates
├── updates/           # Keystone seed / admin initialization
├── public/            # Static assets
└── Procfile / .env.example / package.json
```

## 3. Data models, read as product concepts

| Model | Notable fields in the archive | Product meaning inferred by the proposal |
|---|---|---|
| **Calendar** | `who` (User), `title`, `time`, `location`, `class` (`Public Schedule / Event / Private Schedule / Exhibition`), `attending` | The strongest “social calendar” seed: a person has a schedule; events are one schedule item type, with public/private visibility. |
| **Event** | `eventTitle`, `eventTime`, `freeEvent`, `ticketLink`, `flyer` (S3), `cities` → EventCity, state (`apply/archived/draft/hidden/published`), `author`, `isOrganiser`, `rsvpOnMeetUGo`, `follower` (many Users), `maxRSVPs`, `totalRSVPs` | Event page, capped RSVP and followers. The `rsvpOnMeetUGo` field suggests the old product also contemplated linking out to external ticketing for some events. |
| **RSVP** | `event`, `who`, `attending` (boolean) | A minimal attendance-intent record. The archive flags possible duplicate attendance state alongside `Calendar.attending`, which could drift. |
| **User** | `friends` (many Users), `userName`, `profilePic`, `introduction`, `type` (`person / community / official`), `isAdmin/isVerified` | A friend graph and a community account type. The proposal argues that “community” existed in the model but was not made the main product object. |
| **Discover / DiscoverCategory** | title, content, state, categories | Editorially curated discovery content. |
| **Post / PostCategory** | — | Blog or posts. |
| **Exhibition** | — | Exhibition-type events. |
| **EventCity** | — | City dimension for events. |
| **Enquiry / Token** | — | Enquiry form and account/reset tokens. |

### Three product seeds identified by the archive

1. **Calendar as a first-class object:** a person’s schedule combines public plans, private plans and event attendance—the early shape of a social calendar.
2. **Attendance as a social signal:** fields such as `follower`, `totalRSVPs`, `maxRSVPs` and `remainingRSVPs` suggest that the team saw “who is going” as useful information.
3. **Community as an account type:** `user.type=community` suggests an early community concept, but the proposal says the full loop—community → members → events → intent—was not built.

These are interpretations of the archived model, not evidence that the corresponding workflows were successful with users.

## 4. Why the old product may not have worked (product hypotheses)

The source draft offers these possible explanations; the available code alone cannot establish historical outcomes or causality:

1. **Supply depended heavily on organizers:** events appear to be primarily organizer-posted, while ordinary members may have had fewer reasons to participate. A comment reportedly leaves the `attendees` relationship disabled; verify in the full source before relying on this detail.
2. **No clear revenue mechanism is visible in the reviewed product code:** `ticketLink` appears to send people to another site. Absence in the inspected code does not prove there was no separate commercial activity.
3. **The friend graph was not used prominently in the schedule:** the archive does not find a clear “what are my friends doing this week?” or “who wants to go with me?” loop.
4. **Discovery appears editorial:** the `Discover` area is described as manually published rather than community-led.

**Interpretation to test:** organizer supply is relatively easy to start, while participant-side value depends on trusted relationships, visible opt-in intent and repeat plans. This could explain why a product drifts toward event listings; it is not a confirmed explanation of the old project’s business outcome.

## 5. Technical-debt flags for a rewrite

The archive’s static review flags the following areas for re-checking against the full repository:

- An `Event.schema.pre('save')` hook may call `next()` more than once, creating uncertain write behavior.
- RSVP and Calendar may maintain overlapping counts without transactional guarantees. A new system should choose one source of truth and derive counts from it.
- `RSVP.autokey` appears to use `event.eventTitle` with a uniqueness constraint; duplicate event titles could collide if configured that way.
- `User.js` appears to declare `new keystone.List('User')` twice, with a later declaration potentially replacing the earlier one.
- Test routes (`test.js`, `test2.js`, `test3.js`) appear in the production route tree.

These are review flags, not a complete code or security audit. Do not migrate legacy user data or expose old endpoints without a separate review.

## 6. What to inherit—and what to retire

| Preserve as product DNA | Do not carry forward automatically |
|---|---|
| A social calendar as a core object | KeystoneJS / Pug / old hosting assumptions as the default stack |
| RSVP, capacity and attendance semantics | Editorial-only discovery as the primary discovery mechanism |
| Community accounts, upgraded into explicit communities and memberships | Duplicate attendance counts and fragile hook chains |
| Friend relationships as an optional “friends are interested” signal | A broad, all-city event-listing ambition |
| External `ticketLink` semantics: reference an event instead of rebuilding ticketing | Any unvalidated commission, token or incentive model |

The proposed 2.0 direction is a fresh implementation that preserves the useful concepts, not a direct upgrade of the old application.
