(() => {
  const i18n = window.MeetUGoI18n;
  const copy = {
    en: {
      progressTitle: 'Build log — MeetUGo Alpha',
      progressDescription: 'MeetUGo product development milestones, current limitations, and next validation steps.',
      skipLink: 'Skip to main content', brandHome: 'MeetUGo home', mainNavigation: 'Main navigation',
      backToAlpha: 'Back to Alpha', projectAbout: 'About MeetUGo', languageLabel: 'Language',
      checkingDeployment: 'Checking preview…', progressKicker: 'PRODUCT DEVELOPMENT LOG',
      progressHeroTitle: 'Every step makes<br>going together easier.',
      progressIntro: "Organizer-scanned community attendance and a separate social friend-pair check-in are live in production. The scoped-delegation migration is applied to Supabase as version 20261225165913; live queries confirm invitation-table RLS and the expected helper/RPC definitions and manager policies. The UI is live in Vercel production deployment dpl_B3nVNtAarS7UxUUPttsbknhXHGUD (READY / PROMOTED), from commit 60318cd5cd5f0380e5a88e85fa63d59f18e4692c, under the existing app/ project root. The production alias remains SSO-protected. The existing check-in migration 20261223150551 is unchanged. Local checks pass 92/92 Node tests, JavaScript syntax, git diff --check, and SQL parsing. Browser E2E remains pending; this is not a public launch.",
      currentStageTitle: 'Current status: organizer attendance + social pair check-in · live in production',
      currentStageCopy: 'For active published community activities, organizers open/close attendance, scan each participant’s existing friend QR, and manage the roster; members see only their own attendance status. Attendance is separate from RSVP, with no organizer-shared attendance link and no member self-check-in. Separately, Friends lets users select an eligible shared event and scan a friend QR: non-friends can send a request, while existing friends can check in together after the scanner confirms they are both present. Social check-in is not part of Organizer Tools and creates no event QR. Migration 20261223150551 and live RLS/grants/preinstallation are verified; the Vercel production release is READY / PROMOTED with both flows deployed. The production milestone passed 79/79 tests; current branch checks pass 92/92. Browser E2E remains pending; the site remains SSO-restricted Alpha, not a public launch.',
      delegationStageTitle: "Scoped manager delegation: database applied; UI live in Vercel production",
      delegationStageCopy: "The release adds separate community/activity permission scopes, verified-email and community-target invitations, expiry/revocation, regular-member removal, and guarded RSVP/roster access. Full organizers/admins retain existing access; edit_community delegates can correct pending/declined community copy, while other delegated community operations require an active community. Supabase applied migration version 20261225165913; live queries confirm manager_invitations RLS and the expected helper/RPC definitions and manager policies. Vercel production deployment dpl_B3nVNtAarS7UxUUPttsbknhXHGUD is READY / PROMOTED from commit 60318cd5cd5f0380e5a88e85fa63d59f18e4692c; the existing project root is app/ and non-custom domains remain SSO-protected. Local checks pass 92/92 Node tests, app/test/builder JavaScript syntax, git diff --check, and pglast parsing (81 statements). Only full community managers can create activity-delegate invitations; target communities must stay active to accept/use the grant. Browser E2E remains pending; the live check-in migration is unchanged.",
      delegationStatus: "SUPABASE LIVE · VERCEL PRODUCTION UI LIVE · E2E PENDING",
      registrationStageTitle: "Community activity publishing + formal registration: Supabase and Vercel UI live",
      registrationStageCopy: "Community activities default to draft and require an explicit organizer publish action. Organizers can choose public, member-only, or link-only visibility, configure activity-specific questions, and require review or allow automatic approval. Valid link tokens permit anonymous viewing; submitting registration requires a MeetUGo account, but not community membership. Supabase migration 20261226044903 and the matching Alpha UI are live. Live checks confirmed registration-table RLS, no direct browser table SELECT, anonymous bearer-link resolution, authenticated-only submission, and the draft default. Browser E2E and broader role/RLS validation remain outstanding. The Telegram @TG_021UP QR is live on both site footers. The check-in migration is unchanged.",
      registrationStageStatus: "SUPABASE + VERCEL UI LIVE · BROWSER E2E PENDING · QR LIVE",
      nextSummary: "NEXT · BROWSER E2E VALIDATION",
      timelineDateSetup: '2026-12-20 · COMPLETE', timelineSetupTitle: 'Created a dedicated product folder',
      timelineSetupCopy: 'Added app/ to keep the product build separate from the existing overview site, diagrams, and proposal documents.',
      timelineDateAlpha: '2026-12-20 · ALPHA 0.1', timelineAlphaTitle: 'Completed the community → plan → intent loop',
      timelineAlphaCopy: 'Added community browsing, community creation, plan creation, upcoming plans, and responses for unconfirmed interest or finding/joining companions. Sample content is labeled and is not presented as a real event.',
      timelineDateLocal: '2026-12-20 · ALPHA 0.1', timelineLocalTitle: 'Improved type size and responsive layouts',
      timelineLocalCopy: 'Uses browser Local Storage for interactions, with larger readable text, flexible navigation and cards, keyboard focus, and touch-sized controls across phone and desktop widths.',
      timelineDateLink: '2026-12-20 · LINK-FIRST', timelineLinkTitle: 'Added event-link import and source handoff',
      timelineLinkCopy: 'Paste an existing event or ticket link to prefill details visible in its URL and try public page metadata where the provider allows browser access. Ticketing stays on the original platform.',
      timelineLinkBadge: 'DONE',
      timelineDateDeploy: '2026-12-20 · VERCEL', timelineDeployTitle: 'Deployed Alpha 0.2 (SSO-protected)',
      checkingDeploymentRecord: 'Checking the current deployment location…',
      timelineDateAccounts: '2026-12-20 · ALPHA 0.2', timelineAccountsTitle: 'Added organizer intake, community review, and manager access',
      timelineAccountsCopy: 'Implemented email/password flows, Supabase Auth/schema/RLS, public communities/plans, organizer applications, community approval, community-specific manager routes, and private RSVPs. Review migration 20261221175351 is applied. End-to-end permission flows and email delivery still need testing; Vercel SSO restricts access.', timelineAccountsBadge: 'IMPLEMENTED · E2E PENDING',
      timelineDateTimeZone: '2026-12-20 · TIME ZONES', timelineTimeZoneTitle: 'Deployed IANA time zones for plans',
      timelineTimeZoneCopy: 'Plans store the selected IANA zone and show dates in that zone. When a signed-in user opens the create-plan form, the default is estimated from network IP via ipapi.co; that provider receives the request IP, while the app reads only the time-zone result and does not store the IP. VPN/mobile routing can affect it; lookup failure falls back to the device zone, and users can change it. DST-gap times are rejected; ambiguous times use the earlier occurrence. Migration 20261222033501 is applied. The production build includes feature commit 38fdaf0 and is READY / PROMOTED; browser E2E is pending, and legacy rows use UTC.',
      timelineTimeZoneBadge: 'DEPLOYED · E2E PENDING',
      timelineDatePlanEditing: '2026-12-20 · PRODUCTION', timelinePlanEditingTitle: 'Deployed in-place editing for existing plans',
      timelinePlanEditingCopy: 'Personal, companion, community, and local-created plans can be updated in place by their owner or manager. The editor pre-fills saved data and preserves the plan time zone. Migration 20261222063502 is applied with the existing RLS policy unchanged. The production release is READY / PROMOTED; the plan editor was introduced in commit f416775; browser E2E is pending.',
      timelinePlanEditingBadge: 'DEPLOYED · E2E PENDING',
      timelineDateTools: '2026-12-20 · IMPLEMENTED', timelineToolsTitle: 'Built the organizer tools marketplace and community voting',
      timelineToolsCopy: 'Added a separate tools workspace, developer applications and admin review, catalog listings, and the free native people/items voting tool. Live migration 20261223105528 is applied; table grants/RLS and RPC grants were checked. The marketplace/voting UI is included in the current main production release. At that milestone, Node tests passed 69/69 and local SQL/PGlite checks passed; browser E2E was pending. Paid checkout, payouts, third-party runtimes, and first developer assignment are not enabled.',
      timelineToolsBadge: 'IN PRODUCTION · BROWSER E2E PENDING',
      timelineHeading: 'Development milestones',
      timelineCheckinTitle: 'Released organizer attendance and separate social check-in',
      timelineDateDelegation: "2026-12-20 · SUPABASE LIVE · VERCEL PRODUCTION",
      timelineDelegationTitle: "Released scoped manager delegation to Vercel production",
      timelineDelegationCopy: "Supabase applied the SQL as migration version 20261225165913; live checks confirmed manager_invitations RLS plus the expected helper/RPC definitions and manager policies. Vercel project meetugo-site (root app) deployed the UI in production as dpl_B3nVNtAarS7UxUUPttsbknhXHGUD, READY / PROMOTED, sourced from commit 60318cd5cd5f0380e5a88e85fa63d59f18e4692c. The non-custom production alias remains SSO-protected. Node tests pass 92/92, app/test/builder JavaScript parses, git diff --check passes, and pglast parses 81 statements. Browser E2E remains next; the live check-in migration is unchanged.",
      timelineDelegationBadge: "LIVE IN PRODUCTION · BROWSER E2E PENDING",
      timelineNextTitle: "Run browser E2E for delegation and check-in",
      timelineDateCheckin: '2026-12-20 · QR CHECK-IN · LIVE IN PRODUCTION',
      timelineCheckinCopy: 'Organizer Tools opens/closes attendance and scans each community participant’s existing friend QR; organizers can refresh the roster and remove a record, while members see only their own attendance status. Separately, Friends offers social pair check-in for eligible shared events, or a friend request if the two people are not friends yet. No shared attendance link or event-specific QR is used. Migration 20261223150551 is applied and live RLS/grants/preinstallation are verified. Both UI flows are in the READY / PROMOTED Vercel production release. Node tests pass 79/79; browser E2E remains pending.',
      timelineCheckinBadge: 'LIVE IN PRODUCTION · BROWSER E2E PENDING',
      timelineDateNext: 'NEXT · BROWSER E2E',
      timelineNextCopy: "The scoped-delegation migration is applied to Supabase as version 20261225165913, and the UI is live in Vercel production deployment dpl_B3nVNtAarS7UxUUPttsbknhXHGUD (READY / PROMOTED). Using separate authorized test accounts, verify invitation acceptance, expiry/revocation, every community/activity scope, cross-scope IDs, pending/declined edit-only access, member removal, and RSVP/roster privacy. Also run the existing check-in browser E2E. Confirm authorized testers can access the SSO-protected Alpha; never use real attendee data. Do not alter the live check-in migration.",
      nextHeading: 'Next validation checklist',
      nextItem1: 'Run browser E2E with separate test member, friend, and organizer accounts: participant QR scans, roster privacy/removal, friend-request approval and rescan, social pair consent, shared-event eligibility, and close/reopen.',
      nextItem2: 'Test sign-up, email confirmation, password reset, SMTP delivery, and authorized SSO access before widening the pilot; use test data only.',
      nextItem3: 'Confirm the first developer account from the owner’s own signed-in MeetUGo account; do not guess or hard-code an identity.',
      nextItem4: 'Keep paid checkout, developer payouts, and third-party tool execution disabled until payment, privacy, and sandbox controls are designed and tested.',
      nextItem5: "With separate test accounts, test invitation acceptance, expiry/revocation, status-sensitive community edits, every permission scope, and cross-scope IDOR; the UI is live in Vercel deployment dpl_B3nVNtAarS7UxUUPttsbknhXHGUD and the Supabase migration is version 20261225165913.",
      nextItem6: "Using authorized test accounts, run browser E2E for draft/publish transitions, public/member/link visibility, bearer-link access, registration without community membership, review decisions, and private answer handling. Use test data only and keep the existing check-in migration unchanged.",
      limitsTitle: 'Current Alpha limits — please read',
      limitsCopy: "Scoped manager delegation is live in Vercel production deployment dpl_B3nVNtAarS7UxUUPttsbknhXHGUD; Supabase migration/RLS/RPC/policy checks passed. Organizer-scanned attendance and social friend-pair check-in are also live. Browser E2E has not been run; access to the .vercel.app Alpha remains SSO-restricted, so this is not a public launch. Paid checkout, payouts, and third-party code execution are disabled, and no first developer account is configured. Email delivery may be rate-limited; open signup has no CAPTCHA/spam challenge, the first administrator is assigned manually, and the reported Supabase password minimum is six characters while the UI requires eight. Account deletion/export, private invitations/groups, chat, and full moderation are not implemented. Use test data only. MeetUGo does not sell tickets or process payments.",
      productionAlias: 'Production alias · SSO protected', vercelPreview: 'Vercel Preview', localPreview: 'Local preview', webPreview: 'Web preview',
      productionRecord: 'This page is served from the READY / PROMOTED production alias at {host}. Vercel SSO is required; this is not a public launch.',
      vercelRecord: 'This page is served from a Vercel Preview at {host}. Access may be restricted by the project’s Vercel settings.',
      localRecord: 'This page is being served from a local development environment. Vercel access is not verified from this address.',
      webRecord: 'This page is served from {host}. Check the host’s access settings before sharing the link.',
      productionBadge: 'ALPHA 0.2 · PRODUCTION', previewBadge: 'ALPHA 0.2 · PREVIEW', localBadge: 'ALPHA 0.2 · LOCAL', webBadge: 'ALPHA 0.2 · WEB',
      productionState: 'PRODUCTION · SSO', previewState: 'PREVIEW', localState: 'LOCAL', webState: 'WEB',
    },
    zh: {
      progressTitle: '開發進度 — MeetUGo Alpha',
      progressDescription: 'MeetUGo 產品開發里程碑、目前限制與下一步驗證目標。',
      skipLink: '跳到主要內容', brandHome: 'MeetUGo 首頁', mainNavigation: '主要導覽',
      backToAlpha: '返回試用版', projectAbout: '項目介紹', languageLabel: '語言',
      checkingDeployment: '檢查預覽位置…', progressKicker: '產品開發紀錄',
      progressHeroTitle: '每一步，都讓<br>同行更容易一點。',
      progressIntro: "主辦人掃描社群活動出席與獨立的好友雙人社交簽到已在 production 上線。限定權限委派 migration 已套用至 Supabase，版本為 20261225165913；live query 確認邀請資料表啟用 RLS，預期 helper/RPC 定義與 manager policies 均存在。委派 UI 已於 Vercel production deployment dpl_B3nVNtAarS7UxUUPttsbknhXHGUD 上線（READY／PROMOTED），來源 commit 60318cd5cd5f0380e5a88e85fa63d59f18e4692c，專案 root 為 app/；production alias 仍受 SSO 保護。簽到 migration 20261223150551 維持未變更。本機檢查通過 Node 測試 92/92、JavaScript 語法、git diff --check 與 SQL 解析；瀏覽器 E2E 尚待進行。Alpha 並非公開發行。",
      currentStageTitle: '目前狀態：主辦人出席＋好友雙人簽到 · 已在 production 上線',
      currentStageCopy: '針對 active 社群中已發布的活動，主辦人可開啟／關閉簽到、掃描參加者現有好友 QR 並管理名單；會員只會看到自己的出席狀態。簽到與 RSVP 分開，沒有主辦人分享的簽到連結，也不允許會員自行簽到。好友頁另提供社交雙人簽到：選擇雙方符合資格的共同活動並掃描好友 QR；尚未成為好友時可送出邀請，已是好友則可在掃描者確認雙方都在場後一起簽到。社交簽到不屬於主辦人工具，也不建立活動 QR。Migration 20261223150551 與 live RLS／grants／預裝均已驗證；Vercel production release 已 READY／PROMOTED，兩個流程皆已部署。Production 里程碑測試為 79/79；目前 branch 本機檢查為 92/92。瀏覽器 E2E 待驗證；網站仍是 SSO 保護的 Alpha，並非公開發行。',
      delegationStageTitle: "限定權限管理委派：資料庫已套用，Vercel production UI 已上線",
      delegationStageCopy: "此 release 新增獨立的社群／活動權限、已驗證 email 與指定社群的邀請連結、到期／撤銷、移除一般成員，以及受權限保護的 RSVP／名單存取。完整主辦人／管理員權限維持不變；edit_community 委派者可修正待審／婉拒社群資料，其他委派社群操作須社群狀態為 active。Supabase 已套用 migration version 20261225165913；live query 確認 manager_invitations 啟用 RLS，預期 helper/RPC 定義與 manager policies 均存在。Vercel production deployment dpl_B3nVNtAarS7UxUUPttsbknhXHGUD 已 READY／PROMOTED，來源 commit 60318cd5cd5f0380e5a88e85fa63d59f18e4692c，既有專案 root 為 app/；非自訂網域仍受 SSO 保護。本機檢查通過 Node 測試 92/92、app/test/builder JavaScript 語法、git diff --check 及 pglast 解析 81 statements。僅完整社群管理者可建立活動委派邀請；目標社群須在接受及使用權限時維持 active。瀏覽器 E2E 尚待進行；上線簽到 migration 未變更。",
      delegationStatus: "SUPABASE 已套用 · VERCEL PRODUCTION UI 已上線 · E2E 待測",
      registrationStageTitle: "社群活動發布與正式報名：Supabase schema 與 Vercel UI 已 live",
      registrationStageCopy: "社群活動預設為草稿，須由主辦人明確發布；可設定公開／成員／link-only 可見範圍、活動專屬問題及可選審核。有效 link token 可匿名檢視；送出報名需登入 MeetUGo，但不須加入社群。Supabase migration 20261226044903 與相符的 Alpha UI 已上線。Live 檢查確認報名資料表 RLS、browser roles 無直接 SELECT、匿名 bearer link 查詢、僅登入者可送出報名，以及新活動預設 draft。瀏覽器 E2E 與更完整的角色／RLS 驗證尚待完成。Telegram @TG_021UP QR 已在兩個網站頁尾上線；既有簽到 migration 維持不變。",
      registrationStageStatus: "SUPABASE + VERCEL UI 已 LIVE · BROWSER E2E 待測 · QR 已上線",
      nextSummary: "下一步 · 瀏覽器 E2E 驗證",
      timelineDateSetup: '2026-12-20 · 完成', timelineSetupTitle: '建立獨立的產品開發資料夾',
      timelineSetupCopy: '新增 app/，將產品試作與既有介紹網站、流程圖及提案文件分開。',
      timelineDateAlpha: '2026-12-20 · Alpha 0.1', timelineAlphaTitle: '完成社群 → 計畫 → 同行意願的基本閉環',
      timelineAlphaCopy: '加入社群清單、建立社群與計畫、瀏覽即將到來的計畫，並回應「有興趣但尚未確定」或尋找／加入同行者。示範資料會明確標示，不會冒充真實活動。',
      timelineDateLocal: '2026-12-20 · Alpha 0.1', timelineLocalTitle: '放大字體並改善自適應版面',
      timelineLocalCopy: '使用瀏覽器 Local Storage 保存操作，並放大閱讀文字、調整導覽與卡片在手機和桌面的排版、鍵盤焦點及觸控按鈕尺寸。',
      timelineDateLink: '2026-12-20 · 連結優先', timelineLinkTitle: '加入活動連結帶入與原平台導流',
      timelineLinkCopy: '貼上既有活動或票務連結，先帶入網址可辨識的資料，並嘗試讀取來源允許瀏覽器存取的公開頁面資訊；購票仍留在原平台。',
      timelineLinkBadge: '完成',
      timelineDateDeploy: '2026-12-20 · VERCEL', timelineDeployTitle: '部署 Alpha 0.2（SSO 保護）',
      checkingDeploymentRecord: '正在檢查目前的部署位置…',
      timelineDateAccounts: '2026-12-20 · ALPHA 0.2', timelineAccountsTitle: '加入主辦人申請、社群審核與管理權限',
      timelineAccountsCopy: '已實作電子郵件／密碼流程、Supabase Auth／schema／RLS、公開社群／計畫、主辦人申請、社群審核、社群專屬管理路由與私人 RSVP。審核 migration 20261221175351 已套用。端對端權限與郵件寄送仍待測試；Vercel SSO 會限制存取。', timelineAccountsBadge: '已實作 · E2E 待測',
      timelineDateTimeZone: '2026-12-20 · 行程時區', timelineTimeZoneTitle: '部署 IANA 行程時區',
      timelineTimeZoneCopy: '行程會儲存所選 IANA 時區，日期也依該時區顯示。登入者開啟建立表單時，才透過 ipapi.co 依網路 IP 推估新行程預設時區；該服務會收到請求 IP，App 只讀取時區結果、不儲存 IP。VPN／行動網路路由可能影響推估；失敗時回退至設備時區，仍可手動更改。夏令時間跳過的時刻會拒絕，重複時刻採較早的一次。Migration 20261222033501 已套用；READY／PROMOTED 的 production 版本已包含功能 commit 38fdaf0，瀏覽器 E2E 待驗證；舊資料以 UTC 顯示。',
      timelineTimeZoneBadge: '已部署 · E2E 待測',
      timelineDatePlanEditing: '2026-12-20 · 正式環境', timelinePlanEditingTitle: '部署既有行程原地編輯',
      timelinePlanEditingCopy: '個人、同行、社群及本機建立的行程，可由擁有者或管理者直接更新，不會建立副本。編輯器會預填原資料並保留行程時區。Migration 20261222063502 已套用，既有 RLS policy 不變。Production deployment 狀態為 READY／PROMOTED；行程編輯最初加入於 commit f416775；瀏覽器 E2E 待測。',
      timelinePlanEditingBadge: '已部署 · E2E 待測',
      timelineDateTools: '2026-12-20 · 已實作', timelineToolsTitle: '建立主辦人工具市集與社群投票',
      timelineToolsCopy: '新增獨立工具工作區、開發者申請與管理員審核、市集 listing，以及免費原生人物／項目投票。Live migration 20261223105528 已套用，資料表 grants／RLS 與 RPC grants 均已檢查。市集／投票 UI 已包含於目前 main production release。當時 Node 測試 69/69 通過，本機 SQL／PGlite 檢查也通過；瀏覽器 E2E 待測。付費結帳、payout、第三方 runtime 與首個開發者帳號尚未啟用。',
      timelineToolsBadge: '已在 production · 瀏覽器 E2E 待驗證',
      timelineHeading: '開發里程碑',
      timelineCheckinTitle: '推出主辦人出席與獨立好友社交簽到',
      timelineDateDelegation: "2026-12-20 · SUPABASE 已套用 · VERCEL PRODUCTION",
      timelineDelegationTitle: "已將限定權限管理委派發布至 Vercel production",
      timelineDelegationCopy: "SQL 已以 Supabase migration version 20261225165913 套用；live 檢查確認 manager_invitations 有 RLS，預期 helper/RPC 定義與 manager policies 均存在。Vercel 專案 meetugo-site（root app）已以 production deployment dpl_B3nVNtAarS7UxUUPttsbknhXHGUD 發布 UI，狀態 READY／PROMOTED，來源 commit 60318cd5cd5f0380e5a88e85fa63d59f18e4692c。非自訂 production alias 仍受 SSO 保護。Node 測試 92/92、app/test/builder JavaScript 語法、git diff --check 均通過，pglast 解析 81 statements。瀏覽器 E2E 為下一步；上線簽到 migration 未變更。",
      timelineDelegationBadge: "PRODUCTION 已上線 · 瀏覽器 E2E 待測",
      timelineNextTitle: "執行委派與簽到的瀏覽器 E2E",
      timelineDateCheckin: '2026-12-20 · QR 簽到 · PRODUCTION 已上線',
      timelineCheckinCopy: '主辦人工具可開啟／關閉出席簽到並掃描參加者現有好友 QR；主辦人可重新整理名單及移除紀錄，會員只看自己的出席狀態。好友頁另提供符合資格共同活動的雙人社交簽到；尚未成為好友時可送出好友邀請。沒有分享簽到連結或活動專用 QR。Migration 20261223150551 已套用，live RLS／grants／預裝均已驗證。兩個 UI 流程已在 READY／PROMOTED 的 Vercel production 版本上線。Node 測試 79/79 通過；瀏覽器 E2E 待驗證。',
      timelineCheckinBadge: '已在 PRODUCTION 上線 · 瀏覽器 E2E 待驗證',
      timelineDateNext: '下一步 · 瀏覽器 E2E',
      timelineNextCopy: "限定權限委派 migration 已套用至 Supabase，版本為 20261225165913，UI 已於 Vercel production deployment dpl_B3nVNtAarS7UxUUPttsbknhXHGUD 上線（READY／PROMOTED）。使用不同且已授權的測試帳號，檢查邀請接受／到期／撤銷、每項社群／活動權限、跨範圍 ID、待審／婉拒僅限編輯、移除成員及 RSVP／名單隱私；也要執行既有簽到瀏覽器 E2E。確認測試者可存取 SSO 保護的 Alpha；不要使用真實參加者資料。不可修改上線簽到 migration。",
      nextHeading: '下一個驗證清單',
      nextItem1: '以不同測試會員、好友與主辦人帳號執行瀏覽器 E2E：參加者 QR 掃描、名單隱私／移除、好友邀請核准後重掃、雙人簽到同意、共同活動資格及關閉／重開。',
      nextItem2: '擴大試用前，測試註冊、電子郵件確認、密碼重設、SMTP 寄送及授權 SSO 存取；僅使用測試資料。',
      nextItem3: '從專案管理者本人登入的 MeetUGo 帳號確認首個開發者身份；不得猜測或硬編帳號識別。',
      nextItem4: '付款、開發者分潤及第三方程式執行的付款、隱私與 sandbox 控制完成設計和測試前，維持關閉。',
      nextItem5: "使用不同測試帳號檢查邀請接受／到期／撤銷、依社群狀態限制編輯、每項權限及跨範圍 IDOR；UI 已於 Vercel deployment dpl_B3nVNtAarS7UxUUPttsbknhXHGUD 上線，Supabase migration version 為 20261225165913。",
      nextItem6: '使用已授權的測試帳號執行瀏覽器 E2E，驗證草稿／發布切換、公開／成員／連結可見範圍、bearer link 存取、不加入社群即可報名、審核決定及答案隱私。僅使用測試資料，並維持既有簽到 migration 不變。',
      limitsTitle: '目前 Alpha 限制（請先看）',
      limitsCopy: "限定權限管理委派已於 Vercel production deployment dpl_B3nVNtAarS7UxUUPttsbknhXHGUD 上線；Supabase migration/RLS/RPC/policy 檢查均通過。主辦人出席掃描與好友雙人社交簽到也已在 production 上線。瀏覽器 E2E 尚未執行；Alpha .vercel.app 仍受 SSO 保護，並非公開發行。付費結帳、payout、第三方程式執行均未開放，首個開發者帳號尚未設定。郵件可能受寄送量限制；開放註冊沒有 CAPTCHA／防垃圾註冊挑戰，第一位管理員須手動指派；Supabase 回報的密碼最低長度為 6，介面要求 8。尚未提供帳號刪除／匯出、私人邀請／社群、聊天或完整內容管理。請只使用測試資料。MeetUGo 不售票、不處理付款。",
      productionAlias: '正式 alias · SSO 保護', vercelPreview: 'Vercel 預覽', localPreview: '本機預覽', webPreview: '網頁預覽',
      productionRecord: '此頁由 READY／PROMOTED 的 Vercel production alias 提供服務（{host}）。需要 Vercel SSO 授權；並非公開上線。',
      vercelRecord: '此頁目前由 Vercel Preview 提供服務（{host}）。專案的 Vercel 設定可能限制訪客存取。',
      localRecord: '此頁目前由本機開發環境提供服務；從這個網址無法驗證 Vercel 的訪客存取狀態。',
      webRecord: '此頁由 {host} 提供服務。分享連結前，請先確認主機的存取設定。',
      productionBadge: 'ALPHA 0.2 · PRODUCTION', previewBadge: 'ALPHA 0.2 · 預覽', localBadge: 'ALPHA 0.2 · 本機', webBadge: 'ALPHA 0.2 · 網頁',
      productionState: 'PRODUCTION · SSO', previewState: '預覽', localState: '本機', webState: '網頁',
    },
    vi: {
      progressTitle: 'Nhật ký phát triển — MeetUGo Alpha',
      progressDescription: 'Các cột mốc, giới hạn hiện tại và bước kiểm chứng tiếp theo của MeetUGo.',
      skipLink: 'Bỏ qua đến nội dung chính', brandHome: 'Trang chủ MeetUGo', mainNavigation: 'Điều hướng chính',
      backToAlpha: 'Quay lại bản Alpha', projectAbout: 'Giới thiệu MeetUGo', languageLabel: 'Ngôn ngữ',
      checkingDeployment: 'Đang kiểm tra bản xem trước…', progressKicker: 'NHẬT KÝ PHÁT TRIỂN SẢN PHẨM',
      progressHeroTitle: 'Mỗi bước giúp mọi người<br>dễ dàng đi cùng nhau hơn.',
      progressIntro: "Điểm danh cộng đồng do người tổ chức quét và check-in đôi bạn bè riêng đã hoạt động trên production. Migration ủy quyền theo phạm vi đã được áp dụng cho Supabase với version 20261225165913; truy vấn live xác nhận bảng lời mời bật RLS và có các định nghĩa helper/RPC cùng policy quản lý dự kiến. UI ủy quyền đã được triển khai lên Vercel production bằng deployment dpl_B3nVNtAarS7UxUUPttsbknhXHGUD (READY / PROMOTED), từ commit 60318cd5cd5f0380e5a88e85fa63d59f18e4692c, project root app/; alias production vẫn được bảo vệ bằng SSO. Migration điểm danh 20261223150551 không thay đổi. Kiểm tra cục bộ đạt 92/92 Node test, cú pháp JavaScript, git diff --check và phân tích SQL; E2E trình duyệt vẫn còn. Alpha chưa phải bản ra mắt công khai.",
      currentStageTitle: 'Hiện trạng: điểm danh tổ chức + check-in đôi bạn bè · đã live production',
      currentStageCopy: 'Với hoạt động cộng đồng đã công bố, người tổ chức mở/đóng điểm danh, quét QR bạn bè hiện có của người tham gia và quản lý danh sách; thành viên chỉ xem trạng thái của mình. Điểm danh tách biệt với RSVP, không có liên kết do tổ chức chia sẻ và thành viên không tự điểm danh. Riêng trang Bạn bè cho phép chọn sự kiện chung đủ điều kiện rồi quét QR: người chưa là bạn có thể gửi lời mời, còn bạn bè có thể check-in cùng nhau sau khi người quét xác nhận cả hai đang có mặt. Tính năng xã hội không thuộc Công cụ tổ chức và không tạo QR sự kiện. Migration 20261223150551 cùng RLS/grants/preinstallation đã xác minh; Vercel production READY / PROMOTED và cả hai luồng đã triển khai. Mốc production đạt 79/79 test; kiểm tra cục bộ branch hiện tại đạt 92/92. E2E trình duyệt còn chờ; trang vẫn là Alpha có SSO, chưa phải bản ra mắt công khai.',
      delegationStageTitle: "Ủy quyền quản lý theo phạm vi: DB đã áp dụng; UI Vercel production đã phát hành",
      delegationStageCopy: "Release này bổ sung quyền riêng cho cộng đồng/hoạt động, liên kết mời qua email đã xác minh hoặc cộng đồng đích, thời hạn/thu hồi, xóa thành viên thường và quyền truy cập RSVP/danh sách được kiểm soát. Người tổ chức/quản trị viên đầy đủ giữ nguyên quyền hiện có; người được ủy quyền edit_community có thể sửa thông tin cộng đồng đang chờ/từ chối, các thao tác ủy quyền khác yêu cầu cộng đồng active. Supabase đã áp dụng migration version 20261225165913; truy vấn live xác nhận manager_invitations bật RLS và có các định nghĩa helper/RPC cùng policy quản lý dự kiến. Vercel production deployment dpl_B3nVNtAarS7UxUUPttsbknhXHGUD ở trạng thái READY / PROMOTED, nguồn commit 60318cd5cd5f0380e5a88e85fa63d59f18e4692c, root app/; domain không tùy chỉnh vẫn bị giới hạn bằng SSO. Kiểm tra cục bộ đạt 92/92 Node test, cú pháp JavaScript app/test/builder, git diff --check và pglast phân tích 81 câu lệnh. Chỉ người quản lý cộng đồng đầy đủ mới tạo được lời mời ủy quyền hoạt động; cộng đồng đích phải active khi chấp nhận và sử dụng quyền. E2E trình duyệt vẫn còn; migration điểm danh live không thay đổi.",
      delegationStatus: "SUPABASE ĐÃ ÁP DỤNG · UI VERCEL PRODUCTION ĐÃ LIVE · E2E CÒN",
      registrationStageTitle: "Công bố hoạt động cộng đồng + đăng ký: schema Supabase và UI Vercel đã live",
      registrationStageCopy: "Hoạt động cộng đồng mặc định ở bản nháp và cần người tổ chức chủ động công bố; có thể chọn công khai, thành viên hoặc chỉ người có liên kết, đặt câu hỏi riêng và yêu cầu duyệt. Bearer link hợp lệ cho phép xem ẩn danh; gửi đăng ký cần tài khoản MeetUGo nhưng không cần tham gia cộng đồng. Migration Supabase 20261226044903 cùng UI Alpha tương ứng đã live. Kiểm tra live xác nhận RLS bảng đăng ký, browser không SELECT trực tiếp, bearer link xem ẩn danh, chỉ tài khoản đăng nhập mới gửi đăng ký và hoạt động mới mặc định là bản nháp. E2E trình duyệt và kiểm chứng role/RLS sâu hơn vẫn còn. QR Telegram @TG_021UP đã live ở chân trang cả hai website; migration điểm danh giữ nguyên.",
      registrationStageStatus: "SUPABASE + UI VERCEL ĐÃ LIVE · E2E CÒN · QR ĐÃ LIVE",
      nextSummary: "TIẾP THEO · E2E TRÌNH DUYỆT",
      timelineDateSetup: '2026-12-20 · HOÀN THÀNH', timelineSetupTitle: 'Tạo thư mục riêng cho sản phẩm',
      timelineSetupCopy: 'Thêm app/ để tách bản thử nghiệm sản phẩm khỏi trang giới thiệu, sơ đồ và tài liệu đề xuất hiện có.',
      timelineDateAlpha: '2026-12-20 · ALPHA 0.1', timelineAlphaTitle: 'Hoàn thành luồng cộng đồng → kế hoạch → ý định tham gia',
      timelineAlphaCopy: 'Đã có danh sách và chức năng tạo cộng đồng, tạo kế hoạch, xem kế hoạch sắp tới; thành viên có thể bày tỏ quan tâm chưa xác nhận hoặc tìm/tham gia nhóm đi cùng. Nội dung mẫu được gắn nhãn rõ ràng, không phải sự kiện thật.',
      timelineDateLocal: '2026-12-20 · ALPHA 0.1', timelineLocalTitle: 'Tăng cỡ chữ và cải thiện giao diện thích ứng',
      timelineLocalCopy: 'Thao tác được lưu trong Local Storage; chữ dễ đọc hơn, bố cục điều hướng và thẻ linh hoạt trên điện thoại/máy tính, có focus bàn phím và nút đủ lớn để chạm.',
      timelineDateLink: '2026-12-20 · ƯU TIÊN LIÊN KẾT', timelineLinkTitle: 'Thêm nhập liên kết sự kiện và chuyển tiếp sang nền tảng gốc',
      timelineLinkCopy: 'Dán liên kết sự kiện hoặc vé có sẵn để điền thông tin trong URL và thử đọc metadata công khai nếu nền tảng cho phép trình duyệt truy cập. Việc bán vé vẫn ở nền tảng gốc.',
      timelineLinkBadge: 'HOÀN THÀNH',
      timelineDateDeploy: '2026-12-20 · VERCEL', timelineDeployTitle: 'Triển khai Alpha 0.2 (được bảo vệ bằng SSO)',
      checkingDeploymentRecord: 'Đang kiểm tra môi trường triển khai hiện tại…',
      timelineDateAccounts: '2026-12-20 · ALPHA 0.2', timelineAccountsTitle: 'Thêm yêu cầu người tổ chức, duyệt cộng đồng và quản lý',
      timelineAccountsCopy: 'Đã triển khai luồng email/mật khẩu, Supabase Auth/schema/RLS, cộng đồng/kế hoạch công khai, yêu cầu người tổ chức, duyệt cộng đồng, đường dẫn quản lý riêng theo cộng đồng và RSVP riêng tư. Migration duyệt 20261221175351 đã được áp dụng. Luồng phân quyền E2E và email vẫn cần kiểm thử; Vercel SSO giới hạn quyền truy cập.', timelineAccountsBadge: 'ĐÃ TRIỂN KHAI · CHỜ E2E',
      timelineDateTimeZone: '2026-12-20 · MÚI GIỜ', timelineTimeZoneTitle: 'Triển khai múi giờ IANA cho kế hoạch',
      timelineTimeZoneCopy: 'Kế hoạch lưu múi giờ IANA đã chọn và hiển thị ngày giờ theo múi giờ đó. Khi người dùng đã đăng nhập mở biểu mẫu tạo kế hoạch, múi giờ mặc định được ước tính theo IP mạng qua ipapi.co; dịch vụ nhận IP của yêu cầu, còn ứng dụng chỉ đọc kết quả múi giờ và không lưu IP. VPN/định tuyến di động có thể ảnh hưởng; nếu tra cứu thất bại sẽ dùng múi giờ thiết bị, người dùng luôn có thể đổi thủ công. Giờ không tồn tại khi chuyển DST bị từ chối; giờ lặp chọn lần xuất hiện sớm hơn. Migration 20261222033501 đã áp dụng. Bản production READY / PROMOTED đã bao gồm feature commit 38fdaf0; còn chờ kiểm thử trình duyệt E2E, dữ liệu cũ dùng UTC.',
      timelineTimeZoneBadge: 'ĐÃ TRIỂN KHAI · CHỜ E2E',
      timelineDatePlanEditing: '2026-12-20 · PRODUCTION', timelinePlanEditingTitle: 'Triển khai chỉnh sửa kế hoạch hiện có',
      timelinePlanEditingCopy: 'Kế hoạch cá nhân, tìm bạn đồng hành, cộng đồng và kế hoạch tạo trên thiết bị có thể được chủ sở hữu hoặc người quản lý cập nhật trực tiếp, không tạo bản sao. Biểu mẫu điền sẵn dữ liệu và giữ nguyên múi giờ đã lưu. Migration 20261222063502 đã áp dụng, giữ nguyên RLS hiện có. Bản production ở trạng thái READY / PROMOTED; tính năng chỉnh sửa kế hoạch được giới thiệu ở commit f416775; E2E trên trình duyệt vẫn chờ kiểm thử.',
      timelinePlanEditingBadge: 'ĐÃ TRIỂN KHAI · CHỜ E2E',
      timelineDateTools: '2026-12-20 · ĐÃ TRIỂN KHAI', timelineToolsTitle: 'Xây dựng chợ công cụ và bình chọn cộng đồng',
      timelineToolsCopy: 'Đã thêm khu vực công cụ riêng, đơn đăng ký nhà phát triển và xét duyệt của quản trị viên, danh mục cùng công cụ bình chọn người/vật phẩm miễn phí. Migration live 20261223105528 đã áp dụng; quyền bảng/RLS và RPC grants đã kiểm tra. UI chợ công cụ/bình chọn nằm trong bản production main hiện tại. Ở mốc đó, Node test đạt 69/69 và kiểm tra SQL/PGlite cục bộ đã qua; E2E trình duyệt còn chờ. Thanh toán, payout, runtime bên thứ ba và tài khoản nhà phát triển đầu tiên chưa bật.',
      timelineToolsBadge: 'ĐANG Ở PRODUCTION · CHỜ E2E TRÌNH DUYỆT',
      timelineHeading: 'Các cột mốc phát triển',
      timelineCheckinTitle: 'Đã phát hành điểm danh tổ chức và check-in xã hội riêng',
      timelineDateDelegation: "2026-12-20 · SUPABASE LIVE · VERCEL PRODUCTION",
      timelineDelegationTitle: "Đã phát hành ủy quyền quản lý theo phạm vi lên Vercel production",
      timelineDelegationCopy: "Supabase đã áp dụng SQL dưới migration version 20261225165913; kiểm tra live xác nhận RLS trên manager_invitations cùng các định nghĩa helper/RPC và policy quản lý dự kiến. Vercel project meetugo-site (root app) đã phát hành UI bằng production deployment dpl_B3nVNtAarS7UxUUPttsbknhXHGUD, trạng thái READY / PROMOTED, từ commit 60318cd5cd5f0380e5a88e85fa63d59f18e4692c. Alias production không tùy chỉnh vẫn được bảo vệ bằng SSO. Node test đạt 92/92, cú pháp JavaScript app/test/builder, git diff --check và pglast phân tích 81 câu lệnh đều đạt. Tiếp theo là E2E trình duyệt; migration điểm danh live không thay đổi.",
      timelineDelegationBadge: "ĐÃ LIVE PRODUCTION · E2E TRÌNH DUYỆT CÒN",
      timelineNextTitle: "Chạy E2E trình duyệt cho ủy quyền và điểm danh",
      timelineDateCheckin: '2026-12-20 · QR CHECK-IN · ĐÃ LIVE PRODUCTION',
      timelineCheckinCopy: 'Organizer Tools mở/đóng điểm danh và quét QR bạn bè hiện có của người tham gia; người tổ chức làm mới danh sách/xóa lượt, thành viên chỉ xem trạng thái của mình. Trang Bạn bè cung cấp check-in đôi cho sự kiện chung đủ điều kiện hoặc lời mời kết bạn nếu chưa kết nối. Không dùng liên kết điểm danh chia sẻ hay QR riêng cho sự kiện. Migration 20261223150551 đã áp dụng và RLS/grants/preinstallation live đã xác minh. Cả hai luồng UI nằm trong Vercel production READY / PROMOTED. Node test đạt 79/79; E2E trình duyệt còn chờ.',
      timelineCheckinBadge: 'ĐÃ LIVE PRODUCTION · CHỜ E2E TRÌNH DUYỆT',
      timelineDateNext: 'TIẾP THEO · E2E TRÌNH DUYỆT',
      timelineNextCopy: "Migration ủy quyền đã áp dụng cho Supabase với version 20261225165913 và UI đã live trên Vercel production deployment dpl_B3nVNtAarS7UxUUPttsbknhXHGUD (READY / PROMOTED). Dùng các tài khoản thử nghiệm riêng, được phép để kiểm tra chấp nhận/hết hạn/thu hồi lời mời, mọi phạm vi cộng đồng/hoạt động, ID chéo phạm vi, quyền chỉ sửa cộng đồng đang chờ/từ chối, xóa thành viên và riêng tư RSVP/danh sách. Đồng thời chạy E2E trình duyệt cho luồng điểm danh hiện có. Xác nhận người thử nghiệm được phép truy cập Alpha có SSO; không dùng dữ liệu người tham dự thật. Không sửa migration điểm danh live.",
      nextHeading: 'Danh sách kiểm chứng tiếp theo',
      nextItem1: 'Chạy E2E trình duyệt bằng tài khoản thành viên, bạn bè và người tổ chức thử nghiệm riêng biệt: quét QR, quyền riêng tư/xóa danh sách, duyệt lời mời rồi quét lại, đồng ý check-in đôi, sự kiện đủ điều kiện và đóng/mở lại.',
      nextItem2: 'Trước khi mở rộng pilot, kiểm tra đăng ký, xác nhận email, đặt lại mật khẩu, SMTP và quyền SSO cho người thử nghiệm được phép; chỉ dùng dữ liệu thử.',
      nextItem3: 'Xác nhận tài khoản nhà phát triển đầu tiên từ tài khoản MeetUGo đã đăng nhập của chính chủ dự án; không đoán hoặc hard-code danh tính.',
      nextItem4: 'Tiếp tục tắt thanh toán, payout và thực thi mã bên thứ ba cho đến khi kiểm soát thanh toán, quyền riêng tư và sandbox được thiết kế/kiểm thử.',
      nextItem5: "Dùng tài khoản thử riêng để kiểm tra lời mời, trạng thái cộng đồng, mọi phạm vi quyền và IDOR chéo phạm vi; UI live trên Vercel deployment dpl_B3nVNtAarS7UxUUPttsbknhXHGUD, migration Supabase version 20261225165913.",
      nextItem6: 'Dùng tài khoản thử được cấp quyền để chạy E2E trình duyệt cho trạng thái nháp/công bố, quyền xem công khai/thành viên/liên kết, bearer link, đăng ký không cần tham gia cộng đồng, quyết định duyệt và quyền riêng tư câu trả lời. Chỉ dùng dữ liệu thử nghiệm và giữ nguyên migration điểm danh hiện có.',
      limitsTitle: 'Giới hạn Alpha hiện tại — vui lòng đọc',
      limitsCopy: "Ủy quyền quản lý theo phạm vi đã live trên Vercel production deployment dpl_B3nVNtAarS7UxUUPttsbknhXHGUD; migration/RLS/RPC/policy Supabase đã được kiểm tra. Điểm danh do người tổ chức quét và check-in đôi giữa bạn bè cũng đã live. E2E trình duyệt chưa chạy; Alpha .vercel.app vẫn được bảo vệ bằng SSO, chưa phải bản ra mắt công khai. Thanh toán, payout và chạy mã bên thứ ba chưa bật; chưa cấu hình tài khoản nhà phát triển đầu tiên. Email có thể bị giới hạn; đăng ký mở chưa có CAPTCHA/chống spam, quản trị viên đầu tiên phải gán thủ công; Supabase báo mật khẩu tối thiểu sáu ký tự trong khi giao diện yêu cầu tám. Chưa có xóa/xuất tài khoản, lời mời/nhóm riêng, trò chuyện hoặc kiểm duyệt đầy đủ. Chỉ dùng dữ liệu thử. MeetUGo không bán vé hoặc xử lý thanh toán.",
      productionAlias: 'Production alias · SSO bảo vệ', vercelPreview: 'Bản xem trước Vercel', localPreview: 'Xem trước cục bộ', webPreview: 'Bản xem trước web',
      productionRecord: 'Trang này được cung cấp từ Vercel production alias ở trạng thái READY / PROMOTED ({host}). Cần Vercel SSO; đây không phải bản ra mắt công khai.',
      vercelRecord: 'Trang này được cung cấp từ bản xem trước Vercel tại {host}. Cài đặt Vercel của dự án có thể giới hạn quyền truy cập.',
      localRecord: 'Trang này đang chạy trong môi trường phát triển cục bộ. Không thể xác minh quyền truy cập Vercel từ địa chỉ này.',
      webRecord: 'Trang này được cung cấp từ {host}. Hãy kiểm tra cài đặt truy cập của máy chủ trước khi chia sẻ liên kết.',
      productionBadge: 'ALPHA 0.2 · PRODUCTION', previewBadge: 'ALPHA 0.2 · XEM TRƯỚC', localBadge: 'ALPHA 0.2 · CỤC BỘ', webBadge: 'ALPHA 0.2 · WEB',
      productionState: 'PRODUCTION · SSO', previewState: 'XEM TRƯỚC', localState: 'CỤC BỘ', webState: 'WEB',
    },
  };

  let language = i18n.initial();
  const $ = (selector) => document.querySelector(selector);
  const t = (key, values = {}) => {
    let message = copy[language][key] ?? copy.en[key] ?? key;
    Object.entries(values).forEach(([name, value]) => { message = message.replaceAll(`{${name}}`, String(value)); });
    return message;
  };

  function applyTranslations() {
    document.documentElement.lang = i18n.tags[language];
    document.querySelectorAll('[data-i18n]').forEach((node) => {
      const value = t(node.dataset.i18n);
      if (node.dataset.i18n === 'progressHeroTitle') node.innerHTML = value;
      else node.textContent = value;
    });
    document.querySelectorAll('[data-i18n-aria-label]').forEach((node) => {
      node.setAttribute('aria-label', t(node.dataset.i18nAriaLabel));
    });
    document.querySelectorAll('[data-i18n-content]').forEach((node) => {
      node.setAttribute('content', t(node.dataset.i18nContent));
    });
    const languageSelect = $('#languageSelect');
    languageSelect.value = language;
    languageSelect.setAttribute('aria-label', `${t('languageLabel')}: ${i18n.labels[language]}`);
    languageSelect.title = 'English · 繁體中文 · Tiếng Việt';
    document.title = t('progressTitle');
  }

  function updateDeploymentStatus() {
    const hostname = location.hostname;
    const isProduction = ['meetugo.com', 'www.meetugo.com', 'meetugo.vercel.app', 'meetugo-site.vercel.app'].includes(hostname);
    const isVercelPreview = hostname.endsWith('.vercel.app') && !isProduction;
    const isLocal = ['localhost', '127.0.0.1', '::1'].includes(hostname);
    const statusKey = isProduction ? 'productionAlias' : isVercelPreview ? 'vercelPreview' : isLocal ? 'localPreview' : 'webPreview';
    const badgeKey = isProduction ? 'productionBadge' : isVercelPreview ? 'previewBadge' : isLocal ? 'localBadge' : 'webBadge';
    const stateKey = isProduction ? 'productionState' : isVercelPreview ? 'previewState' : isLocal ? 'localState' : 'webState';
    const recordKey = isProduction ? 'productionRecord' : isVercelPreview ? 'vercelRecord' : isLocal ? 'localRecord' : 'webRecord';
    $('#deployStatus').textContent = t(statusKey);
    $('#deployBadge').textContent = t(badgeKey);
    $('#deploymentRecord').textContent = t(recordKey, { host: location.host });
    $('#deploymentBadge').textContent = t(stateKey);
    $('#deploymentBadge').classList.toggle('is-next', isLocal);
  }

  $('#languageSelect').addEventListener('change', (event) => {
    language = i18n.save(event.currentTarget.value);
    applyTranslations();
    updateDeploymentStatus();
  });

  applyTranslations();
  updateDeploymentStatus();
})();
