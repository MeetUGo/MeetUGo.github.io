# MeetUGo agent handoff / AI 協作交接

**Last updated / 最後更新：2026-12-20**

This file is the repository-level guide for future coding agents. Read [`docs/current-status.en.md`](docs/current-status.en.md) (English) or [`docs/current-status.zh-TW.md`](docs/current-status.zh-TW.md) (繁體中文) for product status, roadmap, deployment and security context. Those pages are the detailed, maintained handoff record.

## Current baseline

- The active Alpha has a Supabase-backed schedule/community flow, organizer onboarding and community review, with RLS as the final authorization boundary. IANA time-zone selection, storage, and plan-zone display are deployed to Vercel production. New-plan defaults are estimated on form open from the visitor's IP via ipapi.co; the provider receives the IP, the app reads only the time-zone result and does not store the IP, and failures fall back to the browser/device zone. Event cards continue to show the saved plan zone.
- The latest applied migration is `20261222063502_plan_edit_community_assignment.sql`; the prior `20261222033501_plan_time_zones.sql` preserves the explicit UTC fallback for legacy rows whose source zone cannot be recovered. The new migration grants only authenticated UPDATE on `plans.community_id`; the existing manager RLS policy remains the authorization boundary. Live privileges were checked: authenticated=true, anon=false.
- In-place editing for personal, companion, community, and local-created plans is deployed to Vercel production in a READY/PROMOTED release (the plan editor was introduced in commit `f416775`), without changing saved-zone display behavior. Browser E2E remains unverified.
- The time-zone baseline passed 17 Node tests, JavaScript syntax checks, migration SQL parsing, and live schema/grant/RPC checks. On the current active plan-editing branch, JavaScript syntax checks, `git diff --check`, and all 22 Node tests pass; its SQL parses and its live column grant/RLS policy have been checked. Browser E2E across roles and time zones, email delivery, and signup-abuse controls remain to be verified.
- The Vercel production alias now includes plan editing and IANA time-zone support; it remains SSO-protected. This is not a public launch.
- MCP, AI-agent access and friend-relationship management are future ideas only. There is no MCP server or agent integration in the current product.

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
