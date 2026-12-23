# MeetUGo Current Status, Roadmap, and Handoff Record

**Snapshot: 2026-12-20** · **Product: Alpha 0.2** · **Live Supabase project `pvunezchqplpxkibhhoc` has migration version `20261223150551` applied; RLS, browser-role grants, six scoped RPCs, existing-community preinstallation, and the future-community trigger were verified. The feature-branch Vercel Preview is READY / STAGED; production still serves `main` commit `90be54d6` pending merge and promotion.**

> This record is the current entry point for product and engineering context. It is intended for collaborators and future AI agents. Planned features are not implemented or committed deliverables. Update this page and the root `AGENTS.md` after meaningful releases.

## In one sentence

MeetUGo Alpha 0.2 includes community planning, plan editing, QR friend requests with recipient approval, friends-only plans, organizer/community management, and time zones. The marketplace/native voting UI is already in production. Live Supabase has the check-in migration applied and verified; this branch adds the organizer attendance and separate social friend-pair UI. Its Vercel Preview is READY / STAGED, but production still serves `main` commit `90be54d6` until this branch is merged and promoted. Browser E2E remains pending. Payments, payouts, and third-party runtimes are not enabled, and the first developer account is not confirmed. AI-agent/MCP remains future exploration.

## What exists now

- **Separate surfaces:** GitHub Pages hosts the product overview, research, and roadmap; Vercel hosts the runnable `app/` Alpha.
- **Plan flow and time zones:** discover approved communities, create private personal plans or public activities, express attendance intent, and view a personal schedule. New plans can select an IANA zone; when a signed-in user opens the creation form, the default is estimated on demand from the network IP through ipapi.co. That provider receives the request IP; the app reads only the time-zone result and does not store the IP. VPN/mobile routing can affect the estimate; lookup failure falls back to the browser/device zone, and users can change it. Wall-clock input is converted in the selected plan zone, while cards, managed activities, and companion details continue to display that plan’s zone and offset. DST-gap times are rejected; ambiguous fall-back times use the earlier occurrence. Legacy rows use UTC because their source zone cannot be recovered. Event and ticket purchases remain on their source platforms.
- **Community management:** organizers and administrators have a separate manager workspace for multiple communities, with an individual detail URL and activity list per community. Personal plans and community discovery are kept separate from management.
- **Accounts and review:** Supabase Auth/Postgres/RLS; members can request organizer access, admins review requests and community submissions, and new communities remain pending until approved. Pending communities are not public or joinable and cannot host activities. Changes to approved public details return to review.
- **URL authorization:** `?view=manage&community=<id>` is a locator, never a credential. Guests and members cannot enter the manager. Organizers can manage only communities they created or are explicitly assigned to; admins can manage communities in the project. Unauthorized IDs fail closed without revealing whether another user's community exists. Database RLS is authoritative.
- **Latest applied migration:** Supabase project `meetugo-alpha` (`pvunezchqplpxkibhhoc`) records check-in migration version `20261223150551`. Live checks confirm RLS on `activity_checkin_sessions`, `activity_checkins`, and `social_activity_checkins`; `anon` and `authenticated` have no direct table grants, while authenticated users can execute the six scoped RPCs. The `activity-check-in` catalog tool is published and installed for the existing community (1/1), and the trigger for future communities exists.
- **Organizer marketplace and voting (in production):** the separate tools workspace, developer applications/admin review, catalog listings, and free native people/items voting are implemented. Only the free native poll tool can be installed; paid checkout, payouts, and third-party runtimes remain disabled. Polls support single/multiple choice and closing times; results are aggregated without voter identities. The latest `main` production release includes this UI, and the first developer account has not been assigned.
- **QR check-in features (live schema; UI promotion pending):** The migration preinstalls `activity-check-in` for existing and future communities. For active, published community activities, organizers open/close attendance, scan participant friend QR codes, and view/remove roster entries; signed-in members see only their own status. Attendance is separate from RSVP, has no shared attendance QR/link, and members cannot self-check-in. Private/friends-only plans and companion activities are outside this tool. Separately, Friends offers social pair check-in for eligible shared events: non-friends can send a friend request and rescan after approval; existing friends can check in together only after scanner consent. Social check-in is not part of Organizer Tools and creates no event QR. The schema and grants are live; the UI is in a READY / STAGED branch Preview, while production promotion and browser E2E remain pending.
- **Plan editing (existing production):** In-place editing for owner-managed personal plans, companion activities, community activities, and local-created plans. The editor pre-fills saved data and preserves the plan-zone display behavior. The required grant migration is applied; browser E2E has not been run.
- **Deployment:** Current production deployment `dpl_FJVpBqdswiFHFXqN2DbmCdGxC9K7` is READY / PROMOTED from `main` commit `90be54d6f397ffe045afe4ff7337ab6ea597f3af` and includes the marketplace/voting UI. The check-in feature branch has a READY / STAGED Vercel Preview; its UI is not yet on the production alias. `.vercel.app` access remains behind SSO; this is not a public launch.
- **Checks run on the current branch:** `node --test tests/*.test.js` passes 78/78; changed app/test JavaScript passes `node --check`; `git diff --check` passes. A PGlite smoke test used stub Supabase objects and is not live-security evidence. Separate live queries verified the migration version, three tables with RLS and no direct browser-role grants, six scoped RPCs, existing-community installation, and future-community trigger. Browser E2E and production UI promotion remain outstanding.

## Not done / current limits

- Full browser E2E permission testing has not yet been completed with separate guest, member, organizer, non-owner organizer, and admin accounts. In particular, test forged/stale community IDs, pending/declined/resubmitted states, and activity writes. The time-zone form flow (including the IP estimate and fallback), cross-zone display, and real companion-detail RPC flow also still need browser E2E verification.
- Email confirmation and password-reset flows still need browser validation; reliable production SMTP, rate limits, and abuse protection need review. Open signup currently has no CAPTCHA. The reported Supabase Auth minimum is six characters while the UI asks for eight; correct and verify the server-side setting. The first admin is provisioned manually by the project owner.
- QR friend requests with recipient approval and friends-only plans are implemented. Full friend revocation/block/report controls, chat, notifications, private communities, self-serve account deletion/export, complete moderation, and external calendar sync remain unimplemented. The first developer account is not configured; do not write or approve a guessed user UUID before the owner’s account is confirmed.
- Complete privacy, retention, block/report, deletion, and export rules before entering real personal data. Use test data only for now.
- MeetUGo does not sell tickets or process payments. Market size, revenue, conversion, and timing statements remain proposal hypotheses; this Alpha does not validate them.

## Suggested roadmap (proposed sequence, not a delivery commitment)

**Go-live status:** The user authorized release. The Supabase migration is applied and verified, and the feature branch Preview is READY / STAGED. Merge this branch to `main`, verify the resulting production deployment, then run browser E2E with test accounts for organizer QR scans, roster privacy/removal, friend-request and social check-in states, and marketplace/voting. Do not set the first developer account until the owner identity is confirmed.

1. **P0 — Role and IDOR verification:** test guests, members, community members, owners/assigned organizers, unrelated organizers, and admins. Check that RLS and UI agree; pending communities/activities stay private; unauthorized `community` IDs never return names, status, activities, or private fields.
2. **P0 — Account lifecycle and abuse controls:** test signup, confirmation email, password reset, sign-out, and cross-device access; configure dependable SMTP, server-side password rules, signup abuse protection, and auditability.
3. **P1 — Safety and account lifecycle:** complete revoke/block/report and visibility controls for existing friend relationships; design deletion/export and data-retention behavior. Assess payment/payout and third-party-runtime risks before expanding the marketplace. Write authorization tests before adding UI.
4. **P1 — Small manual pilot:** start with one city and a few communities. Measure whether members create plans, whether multiple people commit, attendance, and repeat plan creation. Do not treat old proposal targets as proven KPIs.
5. **P2 — Calendar interoperability and AI-agent tooling:** stabilize the APIs and permission model before considering external calendar sync or MCP. Do not let agents write user data before a threat model, consent flow, and tests exist.

## Possible future MCP for AI agents

An MCP (Model Context Protocol) server could eventually let a user-authorized AI agent interact with MeetUGo. Possible tools might include reading the user's visible schedule, creating or editing plans, managing RSVP intent, and—only with explicit user consent—handling friend invitations or relationship changes. **There is no MCP server and no agent access to account data today.** This is an idea to validate, not a committed feature.

Security requirements if explored:

- Use OAuth or short-lived, revocable, granular scopes. Default to read-only; require separate authorization for writes. Never expose a Supabase service-role key or other server secret to a model or agent.
- Every call must act as the signed-in user and re-check RLS, community role, friend relationship, and field visibility on the server. A URL ID, tool argument, or agent-claimed role is never proof of permission.
- Before creating, changing, or deleting plans—or sending/accepting a friend request—show the proposed action and require user confirmation. Keep revocation, rate limits, and an audit trail.
- Do not expose unshared private plans, contact details, friend lists, or attendee data to an agent. Summaries, batch tools, and error messages must not bypass consent.
- Start with a read-only prototype and threat model. Separate calendar and friend scopes; add write tools one at a time and let users revoke them at any time.

## Handoff for the next AI agent

1. Read the root-level `AGENTS.md`, this page, and `app/README.md` plus `supabase/README.md`. Then inspect the current branch, Git status, applied migration list, and latest Vercel deployment; do not rely only on an older conversation summary.
2. Treat database RLS as the source of truth; frontend checks are for UX, not authorization. Do not apply destructive database changes, modify production data, or promote a preview to production without explicit user confirmation.
3. After a meaningful feature, migration, or deployment, update `AGENTS.md`, this page, and the Alpha build log with completed work, pending validation, next steps, commit, migration version, deployment state, and what was not tested.

## Key files

- `app/index.html`, `app/app.js` — Alpha UI, plan/community flows, and routes.
- `app/organizer-tools.js` — organizer marketplace, developer workspace, voting, and native activity check-in UI.
- `app/time-zones.js` — device-zone detection, wall-time/instant conversion, DST handling, and formatting.
- `app/community-access.js` — client-side manager-route role checks; database RLS remains the final boundary.
- `app/plan-editor.js` — plan type and edit-eligibility helpers; frontend checks supplement, not replace, RLS.
- `app/backend.js` — Supabase workspace reads/writes, including plan updates.
- `supabase/migrations/` — versioned schema and policies; latest applied is `20261223105528_organizer_tools_marketplace_voting.sql`.
- `app/progress.html`, `app/progress.js` — Alpha build log and validation status.
- `tests/` — Node tests; run `node --test tests/*.test.js`.
