# MeetUGo agent handoff / AI 協作交接

**Last updated / 最後更新：2026-12-20**

This file is the repository-level guide for future coding agents. Read [`docs/current-status.en.md`](docs/current-status.en.md) (English) or [`docs/current-status.zh-TW.md`](docs/current-status.zh-TW.md) (繁體中文) for product status, roadmap, deployment and security context. Those pages are the detailed, maintained handoff record.

## Current baseline

- The active Alpha has a Supabase-backed schedule/community flow, organizer onboarding and review, QR friend requests with recipient approval, friends-only plans, and RLS as the final authorization boundary. Plan time zones and in-place editing are in the existing production release. The current branch adds a separate organizer marketplace, developer applications/listing review, and a free native people/items voting tool; live Supabase migration `20261223105528_organizer_tools_marketplace_voting.sql` is applied. The Vercel deployment for commit `1e614a6` is READY / STAGED, not PROMOTED; the production alias still points to the prior release.
- The latest applied Supabase migration is `20261223105528_organizer_tools_marketplace_voting.sql`; it adds developer profiles, marketplace catalog/installations, and community-scoped polls/votes. Live checks confirm RLS enabled on all six tables, no `anon` SELECT, `authenticated` SELECT, new RPC EXECUTE grants only for `authenticated`, and the free native voting listing is published. Earlier `plans.community_id` column grants and manager RLS remain in force.
- The prior production alias includes in-place editing for personal, companion, community, and local-created plans (introduced in commit `f416775`) and saved-zone display behavior. The new organizer tools/voting UI is not yet on that alias because its current Vercel deployment is READY / STAGED, not PROMOTED. Browser E2E remains unverified.
- The current branch passed `node --test tests/*.test.js` (69/69), JavaScript syntax checks, `git diff --check`, HTML parsing, SQL parsing (59 statements), and local PGlite migration/behavior smoke tests. Live Supabase RLS/table grants, RPC grants, and the seed listing were checked. Browser E2E, production alias promotion, email delivery, and signup-abuse controls remain to be verified.
- The Vercel production alias still contains the earlier release with plan editing and IANA time zones and remains SSO-protected. The current tool-marketplace branch is not promoted; this is not a public launch.
- QR friend requests with recipient approval and friends-only plans are implemented. MCP and AI-agent access remain future ideas only; there is no MCP server or agent integration in the current product. Full friend revocation/block/report controls remain incomplete.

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
