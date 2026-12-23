# MeetUGo Current Status, Roadmap, and Handoff Record

**Snapshot: 2026-12-20** · **Product: Alpha 0.2** · **Live Supabase has applied `20261223105528_organizer_tools_marketplace_voting.sql`; current-branch check-in migration `20261223121500` is not applied. Existing Vercel deployment `dpl_4qQgz9KTNU26jXL8RUWNEcMeWXHd` is READY / STAGED, not PROMOTED; production alias still serves the prior `567e428` release.**

> This record is the current entry point for product and engineering context. It is intended for collaborators and future AI agents. Planned features are not implemented or committed deliverables. Update this page and the root `AGENTS.md` after meaningful releases.

## In one sentence

MeetUGo Alpha 0.2 includes community planning, plan editing, QR friend requests with recipient approval, friends-only plans, organizer/community management, and time zones. The marketplace and native voting tool are already in the live database; this current branch adds organizer-scanned attendance for published community activities plus a separate social friend-pair check-in flow. Migration `20261223121500_activity_checkin_preinstalled.sql` is authored but has not been applied to Supabase or deployed. The existing Vercel marketplace deployment is still READY / STAGED, not promoted; browser E2E and release validation remain. Payments, payouts, and third-party runtimes are not enabled, and the first developer account is not confirmed. AI-agent/MCP remains future exploration.

## What exists now

- **Separate surfaces:** GitHub Pages hosts the product overview, research, and roadmap; Vercel hosts the runnable `app/` Alpha.
- **Plan flow and time zones:** discover approved communities, create private personal plans or public activities, express attendance intent, and view a personal schedule. New plans can select an IANA zone; when a signed-in user opens the creation form, the default is estimated on demand from the network IP through ipapi.co. That provider receives the request IP; the app reads only the time-zone result and does not store the IP. VPN/mobile routing can affect the estimate; lookup failure falls back to the browser/device zone, and users can change it. Wall-clock input is converted in the selected plan zone, while cards, managed activities, and companion details continue to display that plan’s zone and offset. DST-gap times are rejected; ambiguous fall-back times use the earlier occurrence. Legacy rows use UTC because their source zone cannot be recovered. Event and ticket purchases remain on their source platforms.
- **Community management:** organizers and administrators have a separate manager workspace for multiple communities, with an individual detail URL and activity list per community. Personal plans and community discovery are kept separate from management.
- **Accounts and review:** Supabase Auth/Postgres/RLS; members can request organizer access, admins review requests and community submissions, and new communities remain pending until approved. Pending communities are not public or joinable and cannot host activities. Changes to approved public details return to review.
- **URL authorization:** `?view=manage&community=<id>` is a locator, never a credential. Guests and members cannot enter the manager. Organizers can manage only communities they created or are explicitly assigned to; admins can manage communities in the project. Unauthorized IDs fail closed without revealing whether another user's community exists. Database RLS is authoritative.
- **Latest applied migration:** Supabase project `meetugo-alpha` has applied `20261223105528_organizer_tools_marketplace_voting.sql`; the earlier `20261222063502_plan_edit_community_assignment.sql` grant and manager RLS policy remain in force. Live checks confirm all six new tables have RLS enabled, anon has no SELECT, authenticated has SELECT, the nine new RPCs grant EXECUTE only to authenticated, and the free native-voting catalog item is published.
- **Organizer marketplace and voting (implemented; production UI promotion pending):** the tools workspace is separate from personal schedules and community management. Developer applications, admin review, and free/paid catalog listings are implemented. Only the free native poll tool can be installed; paid checkout, payouts, and third-party runtimes remain disabled. Polls support people/items, single/multiple choice, closing times, and anonymous aggregate results; nonvoters see counts only after closure. Developer status is separate from app roles. The first developer account is not configured.
- **QR check-in features (design and UI work on this branch; not live):** the pending migration seeds `activity-check-in`, preinstalls it for existing communities, and adds a trigger for new ones. For active, published community activities in `plans`, an organizer opens/closes attendance, scans each participant's existing friend QR, and can view/remove roster entries. Signed-in members see only their own attendance state; attendance is separate from RSVP. There is no organizer-shared attendance QR/link and no member self-check-in. Private/friends-only plans and companion activities are outside this organizer tool's scope. Separately, Friends offers social pair check-in for eligible shared events using the existing friend QR: non-friends can send a friend request and rescan after approval; existing friends can check in together after the scanner confirms both are present. Social check-in is not part of Organizer Tools and does not create a separate event QR. The migration is unapplied and the UI is undeployed; browser E2E remains unverified.
- **Plan editing (existing production):** In-place editing for owner-managed personal plans, companion activities, community activities, and local-created plans. The editor pre-fills saved data and preserves the plan-zone display behavior. The required grant migration is applied; browser E2E has not been run.
- **Deployment:** The existing marketplace/voting commit `1e614a6aaa627d170299ec94825f327ba55fe05c` has Vercel production-target deployment `dpl_4qQgz9KTNU26jXL8RUWNEcMeWXHd` READY with substate STAGED and `aliasAssigned=false`; it is not PROMOTED. The production alias still serves the earlier `567e428` release. The current check-in changes have no deployment and are not live; do not claim otherwise. The older `.vercel.app` release remains behind SSO; this is not a public launch.
- **Checks run on the current branch:** `node --test tests/*.test.js` passes 78/78; changed app/test JavaScript passes `node --check`; `git diff --check` passes. A PGlite smoke test applies the pending migration against stubbed Supabase tables/functions and verifies existing/future community preinstall, organizer scanning, member-status privacy, duplicate handling, and social pair check-in. These local checks do not verify live Supabase grants/RLS or replace browser E2E. The migration has not been applied; browser E2E remains unverified.

## Not done / current limits

- Full browser E2E permission testing has not yet been completed with separate guest, member, organizer, non-owner organizer, and admin accounts. In particular, test forged/stale community IDs, pending/declined/resubmitted states, and activity writes. The time-zone form flow (including the IP estimate and fallback), cross-zone display, and real companion-detail RPC flow also still need browser E2E verification.
- Email confirmation and password-reset flows still need browser validation; reliable production SMTP, rate limits, and abuse protection need review. Open signup currently has no CAPTCHA. The reported Supabase Auth minimum is six characters while the UI asks for eight; correct and verify the server-side setting. The first admin is provisioned manually by the project owner.
- QR friend requests with recipient approval and friends-only plans are implemented. Full friend revocation/block/report controls, chat, notifications, private communities, self-serve account deletion/export, complete moderation, and external calendar sync remain unimplemented. The first developer account is not configured; do not write or approve a guessed user UUID before the owner’s account is confirmed.
- Complete privacy, retention, block/report, deletion, and export rules before entering real personal data. Use test data only for now.
- MeetUGo does not sell tickets or process payments. Market size, revenue, conversion, and timing statements remain proposal hypotheses; this Alpha does not validate them.

## Suggested roadmap (proposed sequence, not a delivery commitment)

**Immediate release gate:** the existing marketplace deployment is READY / STAGED, not PROMOTED, and the production alias still serves the previous release. The activity-attendance and social-check-in migration remains unapplied, and these UI changes have no deployment. Local Node tests, syntax/diff checks, and the stub-schema PGlite migration smoke test have passed; they do not verify live Supabase grants/RLS or browser behavior. After an explicit decision to release, apply and verify the migration, deploy, then run browser E2E with test accounts for organizer QR scans, member roster privacy, friend-request and social check-in states, plus marketplace/voting. Do not set the first developer account until the owner's identity is confirmed.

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
