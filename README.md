# MeetUGo 2.0 — Community-first Social Calendar / 社群社交行程表

**產品與文件快照 / Product and documentation snapshot: 2026-12-20**
**狀態 / Status: bilingual proposal and GitHub Pages site + runnable Alpha 0.2 (test deployment, not a public launch)**

> **MeetUGo is not another event-listing or ticketing site.** The proposal is to help people find a plan inside a community they trust, express whether they want to go, and—if they choose—meet up with others.
>
> **MeetUGo 不是另一個活動列表或售票網站。** 提案方向是讓人從信任的社群找到計畫，表達是否同行，並在自願的前提下約人一起出席。

## Website / 網站

- **[Project introduction / 項目介紹](index.html)** — the GitHub Pages entry point / GitHub Pages 靜態網站首頁。
- **[Current status, roadmap & agent handoff / 目前狀況、路線圖與 agent 交接](docs/current-status.zh-TW.md)** — maintained product facts, validation gaps, security guardrails, proposed MCP exploration, and next steps; [English](docs/current-status.en.md) · [GitHub Pages · 繁中](docs/current-status.zh-TW.html) · [Pages · English](docs/current-status.en.html).
- **[Bilingual wireframe gallery / 雙語流程原型圖](prototype/flows.html)** — four member-facing screens plus the proposed system diagram / 四個會員畫面與系統架構提案圖。
- **[MeetUGo Alpha 0.2 / 試用版](https://meetugo.vercel.app/)** — production now includes plan time-zone support (feature commit `38fdaf0`; READY / PROMOTED); its `.vercel.app` domain is protected by SSO, so authorized access is required and this is not a public launch / production 已包含行程時區功能（功能 commit `38fdaf0`；READY／PROMOTED）；`.vercel.app` 網域受 SSO 保護，須授權存取，並非公開上線。
- **[Development log / 開發進度](https://meetugo.vercel.app/progress.html)** — Alpha milestones, limitations and validation checklist / 查看 Alpha 里程碑、限制與驗證清單。
- **Product UI languages / 產品介面語言:** Alpha and its build log default to English, detect the browser's preferred supported language, and can be switched among English, Traditional Chinese, and Vietnamese. / Alpha 與開發紀錄預設英文，會依瀏覽器語言選擇支援語言，並可切換英文、繁體中文與越南文。
- **[Clickable UI concept / 可點擊 UI 示意](prototype/index.html)** — static concept interactions; no login, backend or shared data / 互動示意；無登入、後端或共享資料。

## Publishing / 部署

GitHub Pages deploys through [`.github/workflows/pages.yml`](.github/workflows/pages.yml). The workflow regenerates the translated HTML documents and assembles only the static pages, styles, scripts and diagrams for publication; it does not upload the source ZIP or raw Markdown files as site assets. / GitHub Pages 透過此 workflow 部署，會重新產生雙語文件 HTML，並只打包靜態頁面、樣式、腳本與圖表；不會把來源 ZIP 或 Markdown 原稿放入網站檔案。

## Main proposal archive / 主要提案資料

The user-supplied `meetugo-revival` ZIP is reorganized under [`docs/proposal/`](docs/proposal/README.md). It contains five source documents, translated Traditional Chinese originals, English translations, and bilingual SVGs in `prototype/wireframes/`:

1. [Legacy analysis · 繁中](docs/proposal/01-legacy-analysis.zh-TW.md) · [English](docs/proposal/01-legacy-analysis.en.md)
2. [2026 market research · 繁中](docs/proposal/02-market-research-2026.zh-TW.md) · [English](docs/proposal/02-market-research-2026.en.md)
3. [Product architecture · 繁中](docs/proposal/03-product-architecture.zh-TW.md) · [English](docs/proposal/03-product-architecture.en.md)
4. [Business & operations · 繁中](docs/proposal/04-business-and-ops.zh-TW.md) · [English](docs/proposal/04-business-and-ops.en.md)
5. [Roadmap & estimates · 繁中](docs/proposal/05-roadmap-and-estimates.zh-TW.md) · [English](docs/proposal/05-roadmap-and-estimates.en.md)

## Independent decision-review pack / 獨立決策評估

These earlier documents add a more cautious assessment and should be read alongside the uploaded proposal. They distinguish archived observations, source claims and hypotheses:

- [Product strategy · 繁中](docs/strategy.zh-TW.md) · [English](docs/strategy.en.md)
- [Operations & economics · 繁中](docs/operations-economics.zh-TW.md) · [English](docs/operations-economics.en.md)
- [Technical architecture · 繁中](docs/technical-architecture.zh-TW.md) · [English](docs/technical-architecture.en.md)
- [Research sources, methods and limits / 研究來源與限制](docs/research-sources.md)

## Important interpretation notes / 重要閱讀提醒

- **The collaborative product is a test Alpha, not a public launch.** Vercel production at `https://meetugo.vercel.app` now includes plan time-zone support (feature commit `38fdaf0`; deployment READY / PROMOTED), but its `.vercel.app` domain is protected by SSO. The dedicated Supabase project supports email/password accounts, role-gated public communities/plans, private plans/RSVPs, organizer applications, community review, and a separate manager workspace. Full browser E2E across account roles, deep links and writes, plus email delivery, remain unverified. Use test data only; do not treat UI hiding as authorization. See the [maintained status and handoff record](docs/current-status.en.md) for gaps, security notes and the proposed MCP exploration. The archive’s competitor, acquisition, price, market-size, revenue, cost and schedule claims have not all been independently verified.
- **The project overview and clickable concept remain static.** The separate `app/` Alpha now uses Vercel for static hosting and Supabase Auth/Postgres with Row Level Security. No payment processing, ticket sales, cross-user chat, private-group invitations, or account deletion/export are connected.
- **Wireframe names, dates, events, venues and attendance counts are illustrative content from the archive, not verified live data.** The original ZIP’s embedded `.git` directory is not unpacked into the website.
- **This repository does not include or upgrade the legacy user database or application.** The archived code review is static and partial, not a complete security audit.
- All pricing, timeline and KPI targets are estimates or test gates—not validated financial projections or industry benchmarks.

## Suggested reading order / 建議閱讀順序

1. Read the [project overview](index.html) and [wireframe gallery](prototype/flows.html).
2. Read the five-document [proposal dossier](docs/proposal/README.md).
3. Compare it with the independent [strategy review](docs/strategy.zh-TW.md) and [source register](docs/research-sources.md).
4. Decide whether to run local interviews and a small manual pilot before committing to product development.
