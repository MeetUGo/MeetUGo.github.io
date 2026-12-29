# MeetUGo Supabase setup / Supabase 設定

## Project / 專案

- Project: `meetugo-alpha`
- Region: Singapore (`ap-southeast-1`)
- Project reference: `pvunezchqplpxkibhhoc`
- Authentication: open email/password signup with email confirmation; phone and social providers are not enabled.
- Auth `site_url`: `https://meetugo.com`. The redirect allowlist includes `https://meetugo.com/**`, `https://www.meetugo.com/**`, the existing stable/preview Vercel aliases, local testing on port `4175`, and the current Arena preview origins. Remove temporary Arena origins when they are no longer needed.
- Vercel serves `meetugo.com` as the canonical production host; `www.meetugo.com` has a permanent (308) redirect to the apex. The custom-domain DNS is verified and reports no Vercel misconfiguration. Browser callback code maps stable production aliases to the apex while preserving local and preview origins.
- Supabase email templates use `{{ .ConfirmationURL }}`: the initial email link goes through Supabase Auth verification before redirecting to the configured callback. `smtp_host` is unset, so actual email delivery remains unverified.
- The project currently reports a six-character password minimum while the UI requires eight. The client-side check is not a server security boundary; raise Supabase Auth's password minimum to eight before the pilot.
- The account/role, privacy, private-plan, companion, organizer-review, time-zone, maps/friend, guest-email, friend-request, organizer-marketplace/voting, and activity check-in migrations are applied. The latest applied migration version is `20261223150551` for `20261223121500_activity_checkin_preinstalled`; the app configuration was verified to target this project before applying it. Live checks verified RLS on all three check-in tables, no direct browser-role table grants, authenticated-only browser execution of the six scoped check-in RPCs, installation for the existing community, and a trigger for future communities. The check-in UI is now in the READY / PROMOTED Vercel production release; browser E2E remains. Paid checkout/payout and third-party code execution are not enabled. Anonymous visitors remain limited to approved public activity-card fields; QR friend requests require recipient approval; legacy plans without recoverable source zones use `UTC`.

The frontend config in `app/supabase-config.js` includes the project URL and a **publishable** key. This key is intended to be visible in browser code. Access control depends on the database policies in the migration. A Supabase service-role/secret key must never be copied into the app, Git, or a client-side environment variable.

前端設定 `app/supabase-config.js` 含專案 URL 與 **publishable** 公開金鑰，這類金鑰可出現在瀏覽器程式碼中；資料存取安全仰賴 migration 中的資料庫政策。Supabase service-role／secret 金鑰不可複製到 App、Git 或瀏覽器環境變數。

## Role model / 權限設計

The privacy rules below are active in the live schema after migrations `20261221131049_cross_type_activity_intentions.sql`, `20261221144512_event_links_require_login.sql`, `20261221175351_organizer_intake_community_review.sql`, and `20261222033501_plan_time_zones.sql`. Direct table reads are owner-only for individual RSVP rows; aggregate counts and participant details use separate RPCs with distinct access rules. Community rows and activities are filtered by status and role through RLS. Anonymous roles can select approved card fields including the activity time zone, but not `source_url`; authenticated roles retain URL access. Browser end-to-end behavior still needs user testing.

以下權限已透過 `20261221131049_cross_type_activity_intentions.sql`、`20261221144512_event_links_require_login.sql`、`20261221175351_organizer_intake_community_review.sql` 與 `20261222033501_plan_time_zones.sql` 套用至線上 schema。個別 RSVP 資料表僅允許擁有者直接讀取；聚合人數與同行者資料分別使用存取規則不同的 RPC；社群與活動則依狀態和角色由 RLS 篩選。匿名角色可讀取核准活動卡所需欄位（含時區），但無法查詢 `source_url`；登入角色保留連結讀取權限。瀏覽器端對端行為仍待實際試用。

- **Member / 一般會員:** can create private personal plans, publish public member activities to find companions, read/join public communities, save/remove their own responses, and request organizer access. Every new plan requires sign-in.
- **Organizer / 主辦人:** has member permissions and can create communities for review, edit communities they created or are assigned to organize, and publish community activities only after approval. Editing public details sends the community back for review. Organizer status alone does not expose participant identities or private-plan details.
- **Admin / 管理員:** can manage shared communities/activities, review structured organizer applications, and approve or decline community submissions. New communities are not publicly discoverable or joinable until approved. Participant details remain subject to the companion opt-in.
- New registrations always get `member`; sign-up metadata cannot select a higher role. The app never updates the role column directly.
- Personal plans live in `personal_plans`, with owner-only RLS; member companion activities live in `companion_plans`; organizer-run community activities live in `plans` and require organizer/admin permissions for the selected community. All three tables store an IANA `time_zone` beside `starts_at`; the form defaults to the device zone, while cards and companion details display each plan's saved zone and offset. Legacy rows default to UTC because their original zone cannot be inferred.
- Anonymous `SELECT` grants on `plans` and `companion_plans` are column-limited to public card data. The `source_url` column is available only to the authenticated role.
- Direct RSVP rows are owner-readable only. Public count RPCs return aggregate totals; the companion-detail RPC is limited to authenticated users who also intend to attend and returns only participants who opted in, with their matching plan entry.
- The new UI checks sharing on for new entries and sends that choice explicitly. Database defaults keep legacy rows and older clients that omit the field hidden until the owner opts in.

- **一般會員：** 登入後可建立私人行程、發布公開會員揪伴活動、讀取及加入公開社群、儲存或取消自己的回應，並申請主辦人權限。建立任何行程都必須登入。
- **主辦人：** 可建立社群並送交審核，管理自己建立或獲授主辦人身分的社群；新社群通過審核後才能發布社群活動。變更公開資料會重新送審。主辦人身分本身不會揭露參加者個資或私人行程。
- **管理員：** 可審核結構化主辦人申請及新社群，並管理共享社群／活動。社群核准前不會公開探索或開放加入；參加者資料仍受同行者分享設定限制。
- 新帳號一律為 `member`；註冊 metadata 不能指定較高權限，App 也不會直接更新 role 欄位。
- 私人行程存放於 `personal_plans` 並僅本人可讀；會員揪伴活動存放於 `companion_plans`；主辦人社群活動存放於 `plans`。三種資料表都會在 `starts_at` 旁保存 IANA `time_zone`；填寫表單預設採用設備時區，活動卡與同行者詳情則依各自行程儲存的時區和該時刻偏移量顯示。舊資料無法推知原始時區，因此明確以 UTC 為 fallback。
- `plans` 與 `companion_plans` 給匿名角色的 `SELECT` 權限限於公開活動卡片欄位與時區；只有 authenticated 角色可讀取 `source_url`。
- 參加回應的 RLS 僅允許本人讀取。公開統計 RPC 只回傳聚合人數；同行者明細 RPC 僅向同一活動的已登入意願者提供選擇分享的個資／該筆行程。
- 新介面新增資料時預設勾選分享並明確送出設定；資料庫預設會將舊資料及未傳入此欄位的舊版用戶端保持隱藏，直到擁有者主動開啟。

The applied schema has RLS on profiles, communities/memberships, organizer activities/RSVPs, private personal plans, organizer requests, companion activities/RSVPs, friendships/friend requests, developer profiles, marketplace listings/installations, and activity polls/options/votes. Browser roles cannot directly write these new tool/poll tables. Fixed-search-path `SECURITY DEFINER` RPCs enforce developer/admin review, manager-only installation/poll creation, community-member voting, and organizer-only poll closure. Poll results are aggregated and voter identities are not returned; results stay hidden from a viewer until they vote or the poll closes. Paid checkout/payout and third-party runtime are intentionally unavailable. The browser only receives the publishable key; never embed a service-role key.

### Community manager deep links / 社群管理網址權限

`?view=manage&community=<id>` is untrusted navigation state, not an access token. The UI re-checks the signed-in role and the community's creator/organizer assignment before resolving the ID; it never treats the ID itself as permission. Supabase RLS must remain the source of truth for every query and mutation.

- **Guest:** may receive approved public community/activity-card fields only. A manager URL never reveals a community's private review state or manager controls.
- **Member:** may see approved public communities, eligible joined-community data, and their own private plans/responses; cannot open the manager route or see pending/declined community records.
- **Organizer:** may manage only communities they created or are explicitly assigned to organize. Their own pending/declined review state is visible only in the manager workspace; community activities are manageable only after approval.
- **Admin:** may review submissions and manage all communities. Review RPCs still check the admin role server-side.
- An invalid or unauthorized community ID fails closed; unauthorized roles are redirected away from the manager route and see only a generic not-available message. Do not disclose whether another user's community ID exists.

`?view=manage&community=<id>` 是不可信的導覽參數，不是存取權杖。前端會重新確認登入角色，以及社群建立者／主辦人指派關係後才解析 ID；不能把 ID 本身當成權限。所有讀取與修改仍須以 Supabase RLS 為最終依據。

- **訪客：**僅能取得已核准公開社群／活動卡片欄位。管理網址不能揭露社群的審核狀態或管理操作。
- **會員：**可瀏覽已核准公開社群、符合資格的已加入社群資料，以及自己的私人行程／回應；不能開啟管理路由或讀取待審核／未通過社群。
- **主辦人：**只能管理自己建立或明確指派給自己的社群。自己的待審核／未通過狀態只顯示在管理工作區；社群活動需核准後才能管理。
- **管理員：**可審核申請並管理所有社群；審核 RPC 仍須在伺服器端檢查管理員角色。
- 無效或未授權的社群 ID 必須拒絕存取並使用相同的通用「無法使用」提示；不可洩漏其他使用者的社群 ID 是否存在。

## Organizer marketplace, voting, and activity check-in / 主辦人工具市集、投票與活動簽到

Migration `20261223105528_organizer_tools_marketplace_voting.sql` is applied to the live project. Developer status is separate from account roles: an authenticated user applies for themselves, and only an admin can approve/decline. Approved developers can submit free or paid catalog listings for admin review, but listings are `catalog_only`; only the platform's free `native_poll` tool can currently be installed. The installer rejects paid listings and unsupported runtimes. The seeded `community-voting` item is published and free.

`create_activity_poll` requires an active, published community activity, manager permission, and an installed voting tool. `submit_activity_vote` requires community access, an open poll, valid options, and the configured choice limit. `get_activity_polls` returns aggregates, not voter identities, and withholds result counts from viewers who have not voted until the poll closes. Live inspection confirmed RLS on all six added tables, no `anon` SELECT, authenticated SELECT, and authenticated-only execute grants on the nine RPCs. Browser E2E has not been run; local PGlite smoke tests are not a substitute for that. The first developer account has not been assigned: confirm the owner's signed-in MeetUGo identity before any approval, and never hard-code a guessed UUID.

The live check-in migration is [`migrations/20261223150551_20261223121500_activity_checkin_preinstalled.sql`](migrations/20261223150551_20261223121500_activity_checkin_preinstalled.sql). It seeds the free `activity-check-in` catalog item, backfills installations for existing communities, and installs it for future communities. It creates `activity_checkin_sessions` and organizer-recorded `activity_checkins`; browser roles receive no direct table grants. For active communities and published `public.plans` activities, authenticated managers can open/close attendance, scan a participant's existing `friend_qr_codes.code` through `check_in_activity_attendee`, view the roster, and remove records. The RPC checks organizer permission, community membership for the scanned participant, and an open session. Signed-in community members see only their own recorded status through `get_activity_checkin_status`; RSVP is separate. This organizer tool does not create/share an attendance QR or link and does not allow member self-check-in. Private/friends-only plans and companion activities are out of scope.

The same migration adds `social_activity_checkins` and `record_social_activity_checkin` as a separate Friends-page feature, not part of Organizer Tools. A signed-in user scans an existing friend QR for a selected eligible shared event; the RPC checks that the users are already friends and that `get_qr_meetup_options` still validates the event for both, then records one unique pair/event check-in. The UI offers a friend request instead when they are not friends and requires the scanner to confirm both people are present. No event-specific QR is created. All writes and scoped reads use authenticated RPCs; direct browser table grants remain revoked.

This migration is applied to live Supabase. The project migration list records version `20261223150551`; live queries confirmed that the `activity-check-in` tool is published and installed for the existing community (1 of 1), and that the future-community trigger exists. Live grant checks confirmed RLS is enabled and `anon`/`authenticated` have no direct table privileges on the three check-in tables; only authenticated browser users can execute the scoped check-in RPCs. A local PGlite smoke test applies the migration against stubbed Supabase tables/functions and covers preinstallation, organizer scans, member-status privacy, duplicate handling, and social pair check-in; it is not a substitute for browser E2E or real user-flow validation.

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

4. Sign out of MeetUGo and sign back in. The account panel will then show organizer requests, community submissions, and admin actions.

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

4. 從 MeetUGo 登出再登入，帳號頁就會顯示主辦人申請、社群審核及管理員操作。

## Email and release checklist / 郵件與發布前檢查

- Email confirmation remains on. Supabase's default sender can be limited to test recipients and low sending volume. Add a project-owned SMTP provider before inviting a public pilot.
- Open signup is enabled and CAPTCHA/spam challenges are currently off. Keep the preview test-only and review abuse controls before wider access.
- Do not use real attendee or sensitive personal data yet. The app does not currently provide self-serve account deletion/export, private invitations, chat, or full moderation/audit tools.
- Verify guest/member/organizer/admin read and write boundaries with separate test accounts before widening access.
- The latest production alias is READY / PROMOTED and includes the organizer attendance and social check-in UI. Vercel SSO protection remains enabled for non-custom `.vercel.app` domains. Confirm authorized tester access before sharing; do not describe this test Alpha as a public launch.

- 電子郵件確認保持啟用。Supabase 預設寄信可能只允許測試收件者且寄送量有限；公開試用前請設定專案專用 SMTP。目前開放註冊未啟用 CAPTCHA／防垃圾註冊挑戰，擴大存取前請先檢視濫用防護。
- 目前請勿使用真實參加者或敏感個資。App 尚未提供自助刪除／匯出帳號、私人邀請、聊天或完整內容管理／稽核工具。
- 擴大存取前，請用不同測試帳號驗證訪客、會員、主辦人與管理員的讀寫邊界。
- 目前 production alias 為 READY／PROMOTED，已包含主辦人出席簽到與好友社交簽到 UI。非自訂 `.vercel.app` 網域仍受 Vercel SSO 保護。分享前請確認測試者有授權；不可將此 Alpha 稱為公開發行。
