# MeetUGo Alpha 0.2 / MeetUGo Alpha 0.2

This is the runnable product build, separate from the static bilingual project overview and proposal archive. The app configuration points to Supabase project `pvunezchqplpxkibhhoc`; migration version `20261223150551` for activity check-in is applied and live table/RLS/grant/preinstallation checks passed. The organizer attendance and separate social pair check-in UI are merged to `main` and live in the READY / PROMOTED Vercel production release. The Auth redirect allowlist covers `https://meetugo.vercel.app/**`, including `/connect.html`; however, `smtp_host` is unset, so email delivery has not been verified. Non-custom `.vercel.app` domains remain protected by Vercel SSO. Browser E2E remains unverified. This is a restricted Alpha, not an open public launch.

這是獨立於雙語介紹網站與提案資料的可執行產品版本。App 設定指向 Supabase 專案 `pvunezchqplpxkibhhoc`；活動簽到 migration version `20261223150551` 已套用，live table／RLS／grant／預裝檢查均通過。主辦人出席簽到與獨立好友雙人社交簽到 UI 已合併至 `main`，並於 READY／PROMOTED 的 Vercel production 版本上線。Supabase Auth redirect allowlist 已涵蓋 `https://meetugo.vercel.app/**` 與 `/connect.html`；但 `smtp_host` 尚未設定，郵件寄送仍未驗證。非自訂 `.vercel.app` 網域仍受 Vercel SSO 保護，瀏覽器 E2E 尚未執行。這是受限 Alpha，並非開放公眾使用的正式公開發行。

**Current Arena branch / DB applied, UI release pending:** scoped manager delegation is implemented in `arena/5cfcb640-meetugo-github-io`. Supabase applied `20261225165913_scoped_manager_delegation.sql` as migration version `20261225165913`; live queries confirm invitation-table RLS plus the expected helper/RPC definitions and manager policies. The current branch contains the UI and is being deployed to the existing Vercel production project; browser E2E has not run. Only full community managers can create activity-delegate invitations; target communities must be active when accepting and while using the delegation. Do not alter live check-in migration `20261223150551`. Current local checks: 92/92 Node tests, app/test/builder JavaScript syntax checks, `git diff --check`, and pglast parsing (81 statements). The direct-upload package is local build output, not a separate deployment. / 限定權限委派 migration 已套用至 Supabase（version `20261225165913`），live 查詢確認邀請資料表 RLS、預期 helper/RPC 定義與 manager policies。UI 已在目前 branch，正部署至既有 Vercel production；瀏覽器 E2E 尚未執行。僅完整社群管理者可建立活動委派邀請；接受邀請及使用委派期間，目標社群都必須 active。不可修改已上線簽到 migration `20261223150551`。本機檢查：Node 測試 92/92、app/test/builder JavaScript 語法、`git diff --check` 與 pglast 解析 81 statements 均通過。Direct-upload package 是本機建置輸出，不代表另外部署。

## Local run / 本機執行

From the repository root / 在專案根目錄執行：

```bash
python3 -m http.server 4175 --bind 0.0.0.0 --directory app
```

Open `http://localhost:4175/`. The app uses no local build step. Sign-in loads the pinned Supabase JavaScript SDK from `esm.sh` in the browser and talks directly to Supabase. If the SDK or network is unavailable, the browser-local demo remains available.

開啟 `http://localhost:4175/`。本版本不需要本機建置。登入功能會在瀏覽器載入固定版本的 Supabase JavaScript SDK，並直接連線至 Supabase；若 SDK 或網路不可用，仍可使用本機示範。

## Implemented features / 已實作功能（完整瀏覽器 E2E 尚未驗證）

The cross-type matching, companion activities, visibility controls, signed-in-only event links, registration reminder, organizer applications, community submission/review, separate community manager, QR friend requests/approval, and friends-only plans are implemented. Supabase migrations through `20261223150551` are live. The check-in schema, RLS, browser-role grants, scoped RPCs, existing-community installation, and future-community trigger were verified live. This branch adds an organizer-scanned attendance tool for published community activities and a separate social check-in flow in Friends. The organizer attendance and separate social pair check-in UI are now live in the READY / PROMOTED production release. The production app retains its prominent Friends hub, QR approval flows, share-page RSVP, in-place plan editing, and marketplace/voting UI. Community activity links add the member to that public community, and new share-page responses keep profile sharing off by default while preserving any existing choice. New communities remain pending until admin approval; edits to approved public details return them to review. Management routes check the signed-in role and community assignment; `?view=manage&community=<id>` is navigation state, never authorization, and RLS remains the final boundary. Browser E2E has not been run; use test data and report issues.

跨類型連結比對、揪伴活動、可見性設定、登入後才可查看活動連結、報名提醒、主辦人申請、社群送審／審核、獨立社群管理、QR 好友邀請與收件者審核、好友限定行程均已實作；Supabase migrations 至 `20261223150551` 已套用。Live 已驗證簽到 schema、RLS、browser-role grants、scoped RPC、既有社群預裝及新社群 trigger。本 branch 新增已發布社群活動的主辦人掃描出席簽到工具，以及獨立的好友社交簽到流程；主辦人出席簽到與獨立好友雙人社交簽到 UI 已在 READY／PROMOTED 的 production 版本上線。目前 production 版本也包含好友入口、QR 審核、分享頁 RSVP、行程原地編輯及市集／投票 UI。社群活動連結會同時加入該公開社群；分享頁的新回應預設關閉個人資料分享，且會保留既有選擇。新社群須經管理員核准才公開；已核准社群的公開資料變更會重新送審。管理路由會檢查登入角色與社群指派關係；`?view=manage&community=<id>` 只是導覽狀態，絕非授權依據，最終權限仍由 RLS 執行。瀏覽器 E2E 尚未執行，請先使用測試資料。

## Scoped manager delegation (database applied; UI release pending) / 管理者限定權限委派（資料庫已套用；UI 待發布）

The scoped-delegation migration adds

The migration is live in Supabase as version `20261225165913`; queries confirmed invitation-table RLS and the expected helper/RPC definitions and manager policies. The current branch contains the UI and its Vercel production deployment is pending. Browser E2E remains outstanding. Never edit the already-live check-in migration `20261223150551`.

限定權限委派 migration 新增

委派 migration 已在 Supabase 以 version `20261225165913` 套用；live query 確認邀請資料表 RLS、預期 helper/RPC 定義與 manager policies。UI 已在目前 branch，Vercel production 部署待完成；瀏覽器 E2E 尚待驗證。不可修改已上線的簽到 migration `20261223150551`。此功能仍需瀏覽器 E2E 驗證。

## Live check-in flows / 已上線的簽到流程

Migration `20261223150551_20261223121500_activity_checkin_preinstalled.sql` is applied live and seeds a free built-in `activity-check-in` tool for existing and future communities. For published community activities in active communities, organizers open/close attendance, scan each participant's existing friend QR, and view or remove roster entries. Signed-in community members see only their own attendance state; attendance is separate from RSVP. There is no organizer-shared attendance QR/link and members do not self-check-in. Private/friends-only plans and companion activities are outside this organizer tool's scope. Separately, the Friends page lets signed-in users choose an eligible shared event and scan a person's existing friend QR: a non-friend can receive a friend request, while an existing friend can be checked in as a pair after the scanner confirms they are both present. Social check-in is not part of Organizer Tools and does not create an event QR. Both flows are served through scoped authenticated RPCs without direct browser-role attendance table grants. Live checks confirmed RLS/no direct grants, authenticated browser RPC access, installation for the existing community and a future-community trigger. The UI is live in the READY / PROMOTED production release; browser E2E is pending and the Alpha remains SSO-restricted.

## Previously released in production / 先前已發布至正式環境

The current production alias is the latest Vercel release from `main` (READY / PROMOTED), which includes the marketplace/voting UI and both check-in flows. Supabase migrations through `20261223150551` are live; the check-in schema, table grants/RLS, scoped RPCs, preinstallation, and future-community trigger were verified. The previously released SQL changes enforce required start times, add validated coordinates, keep friend-only records separate from public and personal plans, and add recipient-approved QR friend requests.

- Start date/time is required in the form and in the database for community activities, companion activities, and personal plans. Existing production rows were checked before the constraint was applied; none had a missing start time.
- OpenStreetMap/Nominatim place search and an accessible keyboard/pointer map picker save validated coordinates. Search is rate-limited in the browser; queries are sent to Nominatim, so avoid searching sensitive addresses.
- No-login share pages are available for published public community and companion activities only. Personal and friends-only plans are never exposed through the share page.
- Friends-only plans are visible only to the owner and selected people who remain connected as friends. Owners can invite up to 50 friends; invitees can RSVP. An invite appears in My Schedule until the invitee declines; declined plans remain available in Discover.
- QR codes send pending friend requests; recipients can approve or decline them from the Friends hub. Existing accepted friendships are preserved. Guest sign-up requests require explicit consent; email stays private and is removed when a verified account claims the request, which then waits for recipient approval. Optional meetup confirmations still require both sides.
- Supabase Auth's production redirect allowlist covers `https://meetugo.vercel.app/**`, including `/connect.html`. Custom SMTP is not configured (`smtp_host` is null), so email delivery and provider limits have not been verified. Test email sending before relying on invitations. Browser end-to-end tests have not been run; use test accounts and data.

目前 Vercel production alias 為最新的 READY／PROMOTED `main` 版本，包含市集／投票與兩種簽到 UI。Supabase migrations 至 `20261223150551` 已套用；簽到 schema、table grants／RLS、scoped RPC、預裝與新社群 trigger 均已驗證。先前已發布的資料庫功能會強制開始時間必填、驗證座標、將好友限定行程與公開／私人行程分開保存，並要求 QR 好友邀請由收件者審核通過。

- 社群活動、揪伴活動及私人行程的表單與資料庫皆要求開始日期／時間。套用限制前已檢查正式資料，沒有缺少開始時間的舊資料。
- OpenStreetMap／Nominatim 地點搜尋及支援鍵盤／滑鼠／觸控的地圖選點會儲存驗證過的座標。搜尋在瀏覽器端節流，搜尋字串會傳送給 Nominatim，請避免搜尋敏感地址。
- 免登入分享頁僅適用於已發布的公開社群活動與揪伴活動；私人及好友限定行程不會透過分享頁公開。
- 好友限定行程只供擁有者與仍保持好友關係的指定受邀者查看。擁有者最多可邀請 50 位好友，受邀者可以 RSVP。受邀行程在回覆不參加前會列於「我的行程」；拒絕後仍可在「發現」查看。
- QR Code 會送出待審核的好友邀請，收件者可在好友頁面通過或拒絕；既有已確認好友關係會保留。訪客註冊邀請需要明確同意；訪客 email 保持私密，經驗證帳號領取後即移除，之後仍須收件者審核。選用的見面確認需要雙方確認。
- Supabase Auth 正式站 redirect allowlist 已涵蓋 `https://meetugo.vercel.app/**` 與 `/connect.html`。目前未設定自訂 SMTP（`smtp_host` 為 null），郵件寄送及服務限制尚未驗證；依賴邀請前請先測試寄信。尚未執行瀏覽器端對端測試，請使用測試帳號與資料。

- Email/password sign-up, email confirmation, sign-in, password reset, and sign-out. New accounts start as **members**.
- Every plan requires sign-in. The creation form defaults to a private plan; publishing is an explicit choice. Members can create private personal plans or public member activities, join public communities, and respond to activities. Publishing a community-hosted activity still requires organizer access.
- Every new plan can choose an IANA time zone. The default is estimated on demand from the network IP via ipapi.co when a signed-in user opens the creation form; the provider receives the request IP, while the app reads only the time-zone response and does not store the IP. VPN/mobile routing can affect the estimate; if lookup fails, the browser/device time zone is used. Users can always change it. `datetime-local` values are converted using the selected plan zone, not the viewer’s zone; event cards, managed activities, and companion details show the plan’s zone and offset. DST-gap times are rejected; ambiguous fall-back times use the earlier occurrence. Existing rows use UTC because their original zone cannot be recovered.
- Organizer activities are shared with a selected public community. Members can request organizer access; an administrator approves requests. Organizers can create public communities and publish activities there; administrators can manage shared content and review requests.
- Public activities with the same normalized event link share one unique-person interest count across private plans, member activities, and organizer activities. Private plans contribute only an anonymous count when a matching public activity already exists; a private link alone never creates a public listing.
- Public visitors see activity details and aggregate counts, but activity/registration URLs are withheld from anonymous queries and views. Signed-in people can see the link; after saving a positive response to a linked activity, MeetUGo reminds them that the response is not official registration and offers the event page. Activities without a link skip the external handoff. Signed-in people who also intend to attend may see another participant’s profile and the one plan entry they opted to share. The new UI defaults sharing on for new entries; legacy rows and older clients that omit the setting stay hidden until the owner opts in. Sharing can be turned off per entry, and hidden interests still count. Other private plans and email addresses are never shared.
- Public event/ticket links can still prefill details where available. MeetUGo links back to the original provider; it does not sell tickets or process payment.
- The app and build log support English, Traditional Chinese, and Vietnamese. English is the fallback; browser-language detection and a manual selector are retained.
- Sample plans remain clearly labeled. Guest demo edits stay in the current browser.

- 支援電子郵件／密碼註冊、電子郵件確認、登入、重設密碼與登出；新帳號預設為**一般會員**。
- 建立任何行程都必須登入；建立表單預設為私人行程，發布內容需要明確選擇。一般會員可建立私人行程或公開會員揪伴活動、加入公開社群並回應活動；發布社群主辦活動仍需主辦人權限。
- 新行程可選 IANA 時區。登入者開啟建立表單時，預設會由 ipapi.co 依網路 IP 推估；該服務會收到請求 IP，App 只讀取時區結果，不儲存 IP。VPN／行動網路路由可能影響推估；查詢失敗時回退至瀏覽器／設備時區，使用者仍可手動更改。`datetime-local` 的本地時刻會依所選行程時區轉換，不受瀏覽者設備時區影響；活動卡、管理頁活動及同行者詳情仍顯示行程時區與當時偏移量。夏令時間跳過的不存在時刻會拒絕，重複時刻則採較早的一次。舊資料無法還原原時區，因此以 UTC 顯示。
- 主辦人活動會分享給選定的公開社群。會員可申請主辦人權限，由管理員核准；主辦人可建立公開社群並發布活動，管理員可管理共享內容及審核申請。
- 同一個正規化活動連結會跨私人行程、會員揪伴活動及主辦人活動合併計算不重複人數。私人行程只在已有相同連結的公開活動時匿名納入人數，私人連結本身不會建立公開活動。
- 公開訪客可查看活動資料與聚合人數，但匿名查詢與介面不會取得或顯示活動／報名連結；登入後才能查看。對有連結的活動送出參加意願後，MeetUGo 會提醒這不等於官網報名，並提供活動頁連結；沒有連結的活動不會跳轉外部平台。登入且也想參加的人，可查看其他參加者選擇分享的個人資料及該筆行程；新介面建立的新資料預設開啟分享；舊資料或未傳入設定的舊版用戶端會保持隱藏，直到擁有者主動開啟。可逐筆關閉分享，隱藏的意願仍會計數。其他私人行程與電子郵件不會分享。
- 可貼上既有活動或票務連結帶入可取得的資料；MeetUGo 只導回原平台，不售票、不處理付款。
- App 與開發紀錄支援英文、繁體中文、越南文；英文為預設回退語言，保留裝置語言偵測與手動切換。
- 示範計畫會明確標記；訪客示範操作只保存在目前瀏覽器。

## Roles / 帳號權限

| Role | Permissions |
| --- | --- |
| Member / 會員 | Create private plans and public companion activities; browse/join public communities; respond to activities; request organizer access. |
| Organizer / 主辦人 | Member permissions plus create/manage public communities and publish/manage their community activities. They do not get attendee identities or private-plan details unless they also participate and the person has opted in. |
| Admin / 管理員 | Manage public activities and review organizer-access requests. Participant details remain gated by the same companion opt-in. |

Role checks are enforced by Postgres Row Level Security (RLS), not just by hiding buttons in the UI. Users cannot assign themselves organizer/admin roles. The first administrator must be bootstrapped by the project owner in Supabase; see [`../supabase/README.md`](../supabase/README.md).

權限由 Postgres Row Level Security（RLS）在資料庫端檢查，不只靠介面隱藏按鈕。使用者不能自行把自己升為主辦人或管理員。第一位管理員須由專案管理者在 Supabase 手動設定，請參閱 [`../supabase/README.md`](../supabase/README.md)。

## Data, privacy, and limits / 資料、隱私與限制

- Signed-in accounts, private personal plans, public companion/community activities, memberships, and responses use the dedicated Supabase project in Singapore (`ap-southeast-1`). Guest users cannot create plans. Local demo content remains in browser Local Storage.
- The browser contains only the Supabase **publishable** key. Do not add a service-role/secret key to frontend code or Git. RLS keeps private plans owner-only; public count RPCs return aggregate totals, while a separate RPC returns opted-in participant details only to authenticated people who also intend to attend.
- Activity links normalize scheme, host case/`www`, the source scheme’s default port, trailing slashes, fragments, known tracking parameters, and query ordering. Non-default ports and sensitive query parameters that may identify a different event are retained. Link normalization is for matching, not for fetching or validating ticket links.
- A private-only link is intentionally not discoverable: it does not create a public event card and cannot be queried as a public count target. Its anonymous interest is included after a public organizer/member activity uses the same normalized link. Participant details include display name/avatar and only the exact matching plan entry; email and unrelated personal plans are excluded.
- Email confirmation is enabled, but custom SMTP is not configured (`smtp_host` is null), so invitation and confirmation email delivery has not been verified. Test delivery and configure dependable SMTP before relying on guest invites or widening access. Open signup has no CAPTCHA/spam challenge; keep this Alpha access-controlled and review abuse protections before public access.
- The current Auth configuration reports a six-character password minimum while the UI requires eight. The browser check is not a security boundary; raise the server-side minimum to eight in Supabase Auth settings and verify it before a pilot.
- The initial administrator is assigned manually. Account deletion/export, private-community invitations, chat, notifications, and a full moderation workflow are not implemented. Do not enter sensitive or real attendee data.
- The production deployment is READY/PROMOTED at `https://meetugo.vercel.app`; non-custom `.vercel.app` domains remain protected by Vercel SSO, so authorized access may be required. This test Alpha is not a public launch.
- Event-page metadata is requested directly by the browser; providers may block cross-origin requests. Verify all imported details and purchase tickets only on the provider’s site.

- 已登入帳號、私人行程、公開會員／社群活動、成員資料與回應使用新加坡區域的 Supabase 專案（`ap-southeast-1`）。訪客不可建立行程；本機示範內容仍使用瀏覽器 Local Storage。
- 前端只包含 Supabase **publishable** 公開金鑰；不可把 service-role／secret 金鑰放入前端或 Git。RLS 保護私人行程；公開統計 RPC 只回傳聚合人數，另一個 RPC 只會向同樣有意參加的已登入使用者提供選擇分享的參加者資料。
- 活動連結比對會正規化協定、主機大小寫／`www`、原協定的預設連接埠、結尾斜線、片段、常見追蹤參數及查詢參數順序；非預設連接埠及可能區分不同活動的其他查詢參數會保留。此正規化僅供比對，不代表驗證票務連結。
- 刻意不讓只有私人行程引用的連結被公開探索：私人連結本身不建立公開活動，也不能直接查公開統計；會員或主辦人建立相同連結的公開活動後，私人意願才匿名納入總數。同行者資料只含顯示名稱／頭像及該筆相符行程，不含電子郵件或其他私人行程。
- 已啟用電子郵件確認，但尚未設定自訂 SMTP（`smtp_host` 為 null），邀請與確認郵件是否可正常寄送尚未驗證。依賴訪客邀請或擴大存取前，請先測試寄送並設定穩定的 SMTP。開放註冊目前沒有 CAPTCHA／防垃圾註冊挑戰；請維持 Alpha 存取受控，並在公開開放前檢視濫用防護。
- 目前 Supabase Auth 回報的密碼最低長度為 6 字元，而介面要求 8 字元。前端檢查不能取代伺服器政策；試用前須在 Supabase Auth 設定伺服器端至少 8 字元並驗證。
- 第一位管理員需手動設定。目前尚未提供帳號刪除／匯出、私人社群邀請、聊天、通知與完整內容管理流程。請勿輸入敏感或真實參加者資料。
- 先前的正式 deployment 在 `https://meetugo.vercel.app` 為 READY／PROMOTED；本輪市集／投票 deployment 尚未 PROMOTED。非自訂 `.vercel.app` 網域仍受 Vercel SSO 保護，可能需要授權存取。這是測試 Alpha，並非公開發布。
- 活動頁 metadata 由瀏覽器直接請求，來源平台可能封鎖跨網域讀取。請再次核對帶入資訊，並只在來源平台購票。

## Backend and role migration / 後端與權限 migration

The account schema and RLS rules are in [`../supabase/migrations/20261221093037_meetugo_accounts_roles.sql`](../supabase/migrations/20261221093037_meetugo_accounts_roles.sql), public-only visibility hardening is in [`../supabase/migrations/20261221094728_public_communities_only.sql`](../supabase/migrations/20261221094728_public_communities_only.sql), owner-only private plan storage is in [`../supabase/migrations/20261221115451_private_personal_plans.sql`](../supabase/migrations/20261221115451_private_personal_plans.sql), cross-type activity intentions are in [`../supabase/migrations/20261221131049_cross_type_activity_intentions.sql`](../supabase/migrations/20261221131049_cross_type_activity_intentions.sql), signed-in-only event-link access is in `../supabase/migrations/20261221144512_event_links_require_login.sql`, and the organizer review, IANA time zones, plan end-time defaults/backfill, and public end-time column grants are covered by [`../supabase/migrations/20261221175351_organizer_intake_community_review.sql`](../supabase/migrations/20261221175351_organizer_intake_community_review.sql), [`../supabase/migrations/20261222033501_plan_time_zones.sql`](../supabase/migrations/20261222033501_plan_time_zones.sql), [`../supabase/migrations/20261222090728_plan_end_times.sql`](../supabase/migrations/20261222090728_plan_end_times.sql), and [`../supabase/migrations/20261222090904_public_plan_end_time_select.sql`](../supabase/migrations/20261222090904_public_plan_end_time_select.sql). These migrations are applied to the dedicated `meetugo-alpha` project. The current release's start-time requirement, maps/friend features, and guest-email validation fix are in [`../supabase/migrations/20261223013058_require_plan_start_times.sql`](../supabase/migrations/20261223013058_require_plan_start_times.sql), [`../supabase/migrations/20261223013338_maps_sharing_and_friend_features.sql`](../supabase/migrations/20261223013338_maps_sharing_and_friend_features.sql), [`../supabase/migrations/20261223013500_fix_guest_email_regex.sql`](../supabase/migrations/20261223013500_fix_guest_email_regex.sql), and [`../supabase/migrations/20261223095903_friend_request_approval.sql`](../supabase/migrations/20261223095903_friend_request_approval.sql); all are applied to that project. The public browser configuration is in `supabase-config.js`; it contains no database password or secret API key.

帳號 schema 與 RLS 規則位於 [`../supabase/migrations/20261221093037_meetugo_accounts_roles.sql`](../supabase/migrations/20261221093037_meetugo_accounts_roles.sql)，公開社群限制補強位於 [`../supabase/migrations/20261221094728_public_communities_only.sql`](../supabase/migrations/20261221094728_public_communities_only.sql)，僅擁有者可讀取的私人行程資料表位於 [`../supabase/migrations/20261221115451_private_personal_plans.sql`](../supabase/migrations/20261221115451_private_personal_plans.sql)，跨類型同行意願、登入後才能讀取活動連結分別位於 `20261221131049`、`20261221144512` migrations；主辦人申請／社群審核 migration 是 [`../supabase/migrations/20261221175351_organizer_intake_community_review.sql`](../supabase/migrations/20261221175351_organizer_intake_community_review.sql)，IANA 行程時區 migration 是 [`../supabase/migrations/20261222033501_plan_time_zones.sql`](../supabase/migrations/20261222033501_plan_time_zones.sql)，新增結束時間、兩小時預設與既有資料回填的 migration 是 [`../supabase/migrations/20261222090728_plan_end_times.sql`](../supabase/migrations/20261222090728_plan_end_times.sql)，公開行程結束時間欄位權限則在 [`../supabase/migrations/20261222090904_public_plan_end_time_select.sql`](../supabase/migrations/20261222090904_public_plan_end_time_select.sql)；這些 migration 皆已套用至獨立的 `meetugo-alpha` 專案。本次版本新增的開始時間必填、地圖／好友功能與訪客 email 驗證修正分別位於 [`../supabase/migrations/20261223013058_require_plan_start_times.sql`](../supabase/migrations/20261223013058_require_plan_start_times.sql)、[`../supabase/migrations/20261223013338_maps_sharing_and_friend_features.sql`](../supabase/migrations/20261223013338_maps_sharing_and_friend_features.sql)、[`../supabase/migrations/20261223013500_fix_guest_email_regex.sql`](../supabase/migrations/20261223013500_fix_guest_email_regex.sql) 及 [`../supabase/migrations/20261223095903_friend_request_approval.sql`](../supabase/migrations/20261223095903_friend_request_approval.sql)，均已套用至該專案。前端公開設定在 `supabase-config.js`，不含資料庫密碼或 secret API key。
