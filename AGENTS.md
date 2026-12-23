# MeetUGo agent handoff / AI 協作交接

**Last updated / 最後更新：2026-12-20**

This file is the repository-level guide for future coding agents. Read [`docs/current-status.en.md`](docs/current-status.en.md) (English) or [`docs/current-status.zh-TW.md`](docs/current-status.zh-TW.md) (繁體中文) for product status, roadmap, deployment and security context. Those pages are the detailed, maintained handoff record.

## Current baseline

- The active Alpha has a Supabase-backed schedule/community flow, organizer onboarding and review, QR friend requests with recipient approval, friends-only plans, and RLS as the final authorization boundary. Plan time zones and in-place editing are in the existing production release. This branch includes organizer marketplace/native voting plus two separate QR features: activity organizers scan participant friend-QR codes to record attendance in Organizer Tools; the Friends page offers social pair check-in when two people are already friends, and a friend request otherwise.
- The latest migration applied to live Supabase remains `20261223105528_organizer_tools_marketplace_voting.sql`. The current branch's `20261223121500_activity_checkin_preinstalled.sql` is pending and has not been applied; neither feature is live. It preinstalls a free native attendance tool for existing and future communities. Organizer attendance is scoped to published community activities in active communities: an organizer opens/closes check-in, scans a participant's existing friend QR, and can view/remove the roster; signed-in members see only their own status. Attendance is separate from RSVP and has no organizer-shared token/link or member self-check-in. Social check-in is a separate authenticated friend flow using an existing friend QR, a shared eligible event, and explicit scanner consent; it is not part of Organizer Tools.
- The existing Vercel deployment for commit `1e614a6` is READY / STAGED, not PROMOTED; the production alias still points to the prior release. The current branch's UI has no deployment. Do not claim it or the marketplace UI is live on the production alias. This is not a public launch.
- Current local validation for this design: `node --test tests/*.test.js` passes 78/78; changed application/test JavaScript passes `node --check`; `git diff --check` passes. A PGlite smoke test applies the pending migration against stubbed Supabase tables/functions and verifies existing/future community preinstall, organizer scanning, member status privacy, duplicate handling, and social pair check-in. This does not verify live Supabase grants/RLS or replace browser E2E. Live checks previously applied to marketplace/voting do not cover this pending migration. Browser E2E, applying the check-in migration, and deploying the UI remain outstanding.
- Email delivery and signup-abuse controls remain to be verified. QR friend requests with recipient approval and friends-only plans are implemented. MCP and AI-agent access remain future ideas only; there is no MCP server or agent integration in the current product. Full friend revocation/block/report controls remain incomplete.

## Working rules

1. Before editing, inspect `git status`, the current branch, relevant implementation, tests, migrations and deployment state. Preserve the Arena session's current branch; do not switch or rename branches.
2. Treat RLS and server-side authorization as authoritative. Never infer permission from a route, query parameter, record ID, hidden UI, or an agent's claim. Keep service-role credentials server-side and out of browser or model-accessible tools.
3. Avoid destructive production or database changes and production promotions unless the user explicitly requests them. Do not introduce real personal data into tests or documentation.
4. Validate changes with focused tests and `git diff --check`. For JS changes, run syntax checks and `node --test tests/*.test.js` where relevant. Review security-sensitive migration/RLS changes carefully.
5. Keep documentation honest about implemented, deployed, tested, and proposed work. A deployment is not the same as browser E2E validation; a roadmap is not a commitment.
6. After meaningful work, update this file and both language versions of `docs/current-status.*.md` as needed, plus the Alpha build log. Record date, commit, migration, deployment state, checks performed, known gaps, and next steps.

## Repository map

- `index.html`, `docs/`, `scripts/build_docs.py`: GitHub Pages product site and generated docs.
- `app/`: standalone Vercel Alpha.
- `supabase/migrations/`, `supabase/README.md`: database schema, policies and Supabase notes.
- `tests/`: Node tests (`node --test tests/*.test.js`).
- `app/README.md`, `app/progress.html`, `app/progress.js`: Alpha setup, limitations and build history.
