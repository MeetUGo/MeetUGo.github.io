# MeetUGo agent handoff / AI 協作交接

**Last updated / 最後更新：2026-12-20**

This file is the repository-level guide for future coding agents. Read [`docs/current-status.en.md`](docs/current-status.en.md) (English) or [`docs/current-status.zh-TW.md`](docs/current-status.zh-TW.md) (繁體中文) for product status, roadmap, deployment and security context. Those pages are the detailed, maintained handoff record.

## Current baseline

- The production baseline on `main` includes the Supabase-backed schedule/community flow, organizer onboarding and review, QR friend requests with recipient approval, friends-only plans, plan time zones, in-place editing, and organizer marketplace/native voting. This feature branch adds two separate QR features: activity organizers scan participant friend-QR codes to record attendance in Organizer Tools; the Friends page offers social pair check-in when two people are already friends, and a friend request otherwise.
- The app config `app/supabase-config.js` points to live project `meetugo-alpha` (`pvunezchqplpxkibhhoc`), verified before release. Live Supabase records migration version `20261223150551` for the activity check-in migration. Live checks verified RLS on all three check-in tables, no direct table grants for `anon` or `authenticated`, authenticated-only browser execution for the six scoped RPCs, installation for the existing community, and a trigger for future communities. Organizer attendance is scoped to published community activities in active communities: an organizer opens/closes check-in, scans a participant's existing friend QR, and can view/remove the roster; signed-in members see only their own status. Attendance is separate from RSVP and has no organizer-shared token/link or member self-check-in. Social check-in is a separate authenticated friend flow using an existing friend QR, a shared eligible event, and explicit scanner consent; it is not part of Organizer Tools.
- The latest Vercel production deployment remains READY / PROMOTED on `main` commit `90be54d6f397ffe045afe4ff7337ab6ea597f3af`. This feature branch has a READY / STAGED Vercel Preview; its UI is not on the production alias until the authorized main-branch release completes. The `.vercel.app` site remains SSO-restricted and is not a public launch.
- Current local validation passes `node --test tests/*.test.js` (78/78), changed application/test JavaScript `node --check`, and `git diff --check`. The PGlite smoke test used stubbed Supabase tables/functions and does not verify live grants/RLS; live table grants, RLS, RPC grants, preinstallation, and the future-community trigger were checked separately after migration. Browser E2E and production UI promotion remain outstanding.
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
