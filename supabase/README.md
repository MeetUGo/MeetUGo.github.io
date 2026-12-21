# MeetUGo Supabase setup / Supabase 設定

## Project / 專案

- Project: `meetugo-alpha`
- Region: Singapore (`ap-southeast-1`)
- Project reference: `pvunezchqplpxkibhhoc`
- Authentication: open email/password signup with email confirmation; phone and social providers are not enabled.
- Redirect allowlist: `https://meetugo.vercel.app/**`, the current branch preview alias, local testing on port `4175`, and this session's exact Arena preview origin. Remove the temporary Arena origin when it is no longer needed.
- The project currently reports a six-character password minimum while the UI requires eight. The client-side check is not a server security boundary; raise Supabase Auth's password minimum to eight before the pilot.
- The account/role migration, public-visibility hardening, `private_personal_plans` (`20261221115451`), cross-type companion-intentions migration (`20261221131049`), and signed-in-only event-link migration (`20261221144512`) are applied. Sources: [`migrations/20261221093037_meetugo_accounts_roles.sql`](migrations/20261221093037_meetugo_accounts_roles.sql), [`migrations/20261221094728_public_communities_only.sql`](migrations/20261221094728_public_communities_only.sql), [`migrations/20261221115451_private_personal_plans.sql`](migrations/20261221115451_private_personal_plans.sql), [`migrations/20261221131049_cross_type_activity_intentions.sql`](migrations/20261221131049_cross_type_activity_intentions.sql), and [`migrations/20261221144512_event_links_require_login.sql`](migrations/20261221144512_event_links_require_login.sql). Anonymous visitors can still load public activity-card fields and aggregate counts; only authenticated users can select the source/registration URLs.

The frontend config in `app/supabase-config.js` includes the project URL and a **publishable** key. This key is intended to be visible in browser code. Access control depends on the database policies in the migration. A Supabase service-role/secret key must never be copied into the app, Git, or a client-side environment variable.

前端設定 `app/supabase-config.js` 含專案 URL 與 **publishable** 公開金鑰，這類金鑰可出現在瀏覽器程式碼中；資料存取安全仰賴 migration 中的資料庫政策。Supabase service-role／secret 金鑰不可複製到 App、Git 或瀏覽器環境變數。

## Role model / 權限設計

The privacy rules below are active in the live schema after migrations `20261221131049_cross_type_activity_intentions.sql` and `20261221144512_event_links_require_login.sql`. Direct table reads are owner-only for individual RSVP rows; aggregate counts and participant details use separate RPCs with distinct access rules. Anonymous roles cannot select `source_url` from public activity tables; authenticated roles retain that access. Browser end-to-end behavior still needs user testing.

以下權限已透過 `20261221131049_cross_type_activity_intentions.sql` 與 `20261221144512_event_links_require_login.sql` 套用至線上 schema。個別 RSVP 資料表僅允許擁有者直接讀取；聚合人數與同行者資料分別使用存取規則不同的 RPC。匿名角色無法查詢公開活動資料表的 `source_url`，登入角色則保留讀取權限；瀏覽器端對端行為仍待實際試用。

- **Member / 一般會員:** can create private personal plans, publish public member activities to find companions, read/join public communities, save/remove their own responses, and request organizer access. Every new plan requires sign-in.
- **Organizer / 主辦人:** has member permissions and can manage public communities/activities they created or are assigned to organize. Organizer status alone does not expose participant identities or private-plan details.
- **Admin / 管理員:** can manage public communities/activities and approve or decline organizer-access requests. Participant details remain subject to the companion opt-in.
- New registrations always get `member`; sign-up metadata cannot select a higher role. The app never updates the role column directly.
- Personal plans live in `personal_plans`, with owner-only RLS; member companion activities live in `companion_plans`; organizer-run community activities live in `plans` and require organizer/admin permissions for the selected community.
- Anonymous `SELECT` grants on `plans` and `companion_plans` are column-limited to public card data. The `source_url` column is available only to the authenticated role.
- Direct RSVP rows are owner-readable only. Public count RPCs return aggregate totals; the companion-detail RPC is limited to authenticated users who also intend to attend and returns only participants who opted in, with their matching plan entry.
- The new UI checks sharing on for new entries and sends that choice explicitly. Database defaults keep legacy rows and older clients that omit the field hidden until the owner opts in.

- **一般會員：** 登入後可建立私人行程、發布公開會員揪伴活動、讀取及加入公開社群、儲存或取消自己的回應，並申請主辦人權限。建立任何行程都必須登入。
- **主辦人：** 除會員權限外，可管理自己建立或獲授主辦人身分的公開社群／活動。主辦人身分本身不會揭露參加者個資或私人行程。
- **管理員：** 可管理公開社群／活動，並核准或婉拒主辦人申請；參加者資料仍受同行者分享設定限制。
- 新帳號一律為 `member`；註冊 metadata 不能指定較高權限，App 也不會直接更新 role 欄位。
- 私人行程存放於 `personal_plans` 並僅本人可讀；會員揪伴活動存放於 `companion_plans`；主辦人社群活動存放於 `plans`。
- `plans` 與 `companion_plans` 給匿名角色的 `SELECT` 權限限於公開活動卡片欄位；只有 authenticated 角色可讀取 `source_url`。
- 參加回應的 RLS 僅允許本人讀取。公開統計 RPC 只回傳聚合人數；同行者明細 RPC 僅向同一活動的已登入意願者提供選擇分享的個資／該筆行程。
- 新介面新增資料時預設勾選分享並明確送出設定；資料庫預設會將舊資料及未傳入此欄位的舊版用戶端保持隱藏，直到擁有者主動開啟。

The applied schema has RLS on profiles, communities, community membership, organizer activities/RSVPs, private personal plans, organizer requests, member companion activities, and companion RSVPs. Migration `20261221131049` also makes direct RSVP reads owner-only and adds fixed-search-path `SECURITY DEFINER` count/detail RPCs. The browser only receives the publishable key; do not create or embed a service-role key for the static app.

目前已套用的 schema 在 profiles、社群、成員、主辦活動／RSVP、私人行程、主辦人申請、會員揪伴活動及同行 RSVP 啟用 RLS。Migration `20261221131049` 亦將直接讀取 RSVP 限為本人，並新增固定 `search_path` 的聚合統計／同行者明細 RPC。靜態 App 只使用 publishable 公開金鑰，不建立或嵌入 service-role 金鑰。

## First administrator bootstrap / 設定第一位管理員

There is intentionally no “make me admin” button or first-user public RPC: either would let an unauthenticated visitor race to take over an empty project. After the project owner creates and confirms their own account:

1. Open the Supabase dashboard for project reference `pvunezchqplpxkibhhoc`.
2. In **Authentication → Users**, copy the UUID for the confirmed owner account.
3. In **SQL Editor**, replace the placeholder below with that UUID and run the statement once:

```sql
update public.profiles
set role = 'admin'
where id = 'REPLACE_WITH_THE_CONFIRMED_OWNER_USER_UUID'::uuid
  and role = 'member';
```

4. Sign out of MeetUGo and sign back in. The account panel will then show organizer requests and admin actions.

此處刻意不提供公開的「把自己設為管理員」按鈕或首位使用者 RPC，以免訪客搶先接管空白專案。專案管理者建立並確認自己的帳號後：

1. 開啟 Supabase 專案（reference：`pvunezchqplpxkibhhoc`）。
2. 到 **Authentication → Users**，複製已確認帳號的 UUID。
3. 在 **SQL Editor** 將下方 placeholder 換成該 UUID，執行一次：

```sql
update public.profiles
set role = 'admin'
where id = 'REPLACE_WITH_THE_CONFIRMED_OWNER_USER_UUID'::uuid
  and role = 'member';
```

4. 從 MeetUGo 登出再登入，帳號頁就會顯示主辦人申請與管理員操作。

## Email and release checklist / 郵件與發布前檢查

- Email confirmation remains on. Supabase's default sender can be limited to test recipients and low sending volume. Add a project-owned SMTP provider before inviting a public pilot.
- Open signup is enabled and CAPTCHA/spam challenges are currently off. Keep the preview test-only and review abuse controls before wider access.
- Do not use real attendee or sensitive personal data yet. The app does not currently provide self-serve account deletion/export, private invitations, chat, or full moderation/audit tools.
- Verify guest/member/organizer/admin read and write boundaries with separate test accounts before widening access.
- The production deployment is READY/PROMOTED, but Vercel SSO protection remains enabled for non-custom `.vercel.app` domains. Confirm authorized tester access before sharing; do not describe this test Alpha as a public launch.

- 電子郵件確認保持啟用。Supabase 預設寄信可能只允許測試收件者且寄送量有限；公開試用前請設定專案專用 SMTP。目前開放註冊未啟用 CAPTCHA／防垃圾註冊挑戰，擴大存取前請先檢視濫用防護。
- 目前請勿使用真實參加者或敏感個資。App 尚未提供自助刪除／匯出帳號、私人邀請、聊天或完整內容管理／稽核工具。
- 擴大存取前，請用不同測試帳號驗證訪客、會員、主辦人與管理員的讀寫邊界。
- 目前 Vercel 預覽可能需要專案成員權限；未獨立確認存取保護與部署目標前，不可稱為公開或正式上線。
