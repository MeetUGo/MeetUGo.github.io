# MeetUGo Current Status, Roadmap, and Handoff Record

**Snapshot: 2026-12-20** · **Product: Alpha 0.2** · **Plan time zones deployed to Vercel production (`38fdaf0`); the production alias remains protected by Vercel SSO, so this is not a public launch.**

> This record is the current entry point for product and engineering context. It is intended for collaborators and future AI agents. Planned features are not implemented or committed deliverables. Update this page and the root `AGENTS.md` after meaningful releases.

## In one sentence

MeetUGo Alpha 0.2 now has a runnable community-plan flow, Supabase accounts and database permissions, organizer/community review, a separate community-management workspace, and deployed plan time-zone selection, storage, and plan-zone display. The next priority is testing real role boundaries, time-zone flows, and deep links, then a small pilot; friend relationships and AI-agent/MCP support remain future exploration, not current product features.

## What exists now

- **Separate surfaces:** GitHub Pages hosts the product overview, research, and roadmap; Vercel hosts the runnable `app/` Alpha.
- **Plan flow and time zones:** discover approved communities, create private personal plans or public activities, express attendance intent, and view a personal schedule. New plans can select an IANA zone; when a signed-in user opens the creation form, the default is estimated on demand from the network IP through ipapi.co. That provider receives the request IP; the app reads only the time-zone result and does not store the IP. VPN/mobile routing can affect the estimate; lookup failure falls back to the browser/device zone, and users can change it. Wall-clock input is converted in the selected plan zone, while cards, managed activities, and companion details continue to display that plan’s zone and offset. DST-gap times are rejected; ambiguous fall-back times use the earlier occurrence. Legacy rows use UTC because their source zone cannot be recovered. Event and ticket purchases remain on their source platforms.
- **Community management:** organizers and administrators have a separate manager workspace for multiple communities, with an individual detail URL and activity list per community. Personal plans and community discovery are kept separate from management.
- **Accounts and review:** Supabase Auth/Postgres/RLS; members can request organizer access, admins review requests and community submissions, and new communities remain pending until approved. Pending communities are not public or joinable and cannot host activities. Changes to approved public details return to review.
- **URL authorization:** `?view=manage&community=<id>` is a locator, never a credential. Guests and members cannot enter the manager. Organizers can manage only communities they created or are explicitly assigned to; admins can manage communities in the project. Unauthorized IDs fail closed without revealing whether another user's community exists. Database RLS is authoritative.
- **Latest applied migration:** Supabase project `meetugo-alpha` has applied `20261222063502_plan_edit_community_assignment.sql` after the plan time-zone migration `20261222033501_plan_time_zones.sql`. The new migration adds only the `authenticated` column-level UPDATE grant for `plans.community_id`; live checks confirm `authenticated` can update it, `anon` cannot, and the existing `plans_update_by_community_manager` RLS policy remains in force.
- **Plan editing (active branch, not deployed):** The current branch adds in-place editing for owner-managed personal plans, companion activities, community activities, and local-created plans. The editor pre-fills the saved data, including source link, community, date/time, and IANA zone; it keeps existing plan-zone display behavior and does not create a duplicate. The grant migration is applied; the application feature has not yet been deployed.
- **Deployment:** Vercel production still includes only the plan time-zone feature introduced in commit `38fdaf0` (READY / PROMOTED). Production aliases, including `https://meetugo.vercel.app`, point to that deployment. `.vercel.app` remains behind SSO, so access is limited to authorized users; this is not a public launch.
- **Checks run:** Current branch JavaScript syntax checks and all 22 Node tests pass; `git diff --check` passes. The new migration SQL parses, and its live grant plus existing RLS policy were verified. Browser E2E remains unverified.

## Not done / current limits

- Full browser E2E permission testing has not yet been completed with separate guest, member, organizer, non-owner organizer, and admin accounts. In particular, test forged/stale community IDs, pending/declined/resubmitted states, and activity writes. The time-zone form flow (including the IP estimate and fallback), cross-zone display, and real companion-detail RPC flow also still need browser E2E verification.
- Email confirmation and password-reset flows still need browser validation; reliable production SMTP, rate limits, and abuse protection need review. Open signup currently has no CAPTCHA. The reported Supabase Auth minimum is six characters while the UI asks for eight; correct and verify the server-side setting. The first admin is provisioned manually by the project owner.
- There is no friend graph or friend invitation flow, chat, notifications, private communities, self-serve account deletion/export, full report/moderation tooling, or external calendar sync.
- Complete privacy, retention, block/report, deletion, and export rules before entering real personal data. Use test data only for now.
- MeetUGo does not sell tickets or process payments. Market size, revenue, conversion, and timing statements remain proposal hypotheses; this Alpha does not validate them.

## Suggested roadmap (proposed sequence, not a delivery commitment)

1. **P0 — Role and IDOR verification:** test guests, members, community members, owners/assigned organizers, unrelated organizers, and admins. Check that RLS and UI agree; pending communities/activities stay private; unauthorized `community` IDs never return names, status, activities, or private fields.
2. **P0 — Account lifecycle and abuse controls:** test signup, confirmation email, password reset, sign-out, and cross-device access; configure dependable SMTP, server-side password rules, signup abuse protection, and auditability.
3. **P1 — Safety and account lifecycle:** define consent, revoke, block, report, and visibility rules for future friend relationships; design deletion/export and data-retention behavior. Write authorization tests before building the UI.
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
- `app/time-zones.js` — device-zone detection, wall-time/instant conversion, DST handling, and formatting.
- `app/community-access.js` — client-side manager-route role checks; database RLS remains the final boundary.
- `app/plan-editor.js` — plan type and edit-eligibility helpers; frontend checks supplement, not replace, RLS.
- `app/backend.js` — Supabase workspace reads/writes, including plan updates.
- `supabase/migrations/` — versioned schema and policies; latest applied is `20261222063502_plan_edit_community_assignment.sql`.
- `app/progress.html`, `app/progress.js` — Alpha build log and validation status.
- `tests/` — Node tests; run `node --test tests/*.test.js`.
