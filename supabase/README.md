# MeetUGo Supabase setup / Supabase 設定

## Project / 專案

- Project: `meetugo-alpha`
- Region: Singapore (`ap-southeast-1`)
- Project reference: `pvunezchqplpxkibhhoc`
- Authentication: open email/password signup with email confirmation; phone and social providers are not enabled.
- Redirect allowlist: `https://meetugo.vercel.app/**`, the current branch preview alias, local testing on port `4175`, and this session's exact Arena preview origin. Remove the temporary Arena origin when it is no longer needed.
- The project currently reports a six-character password minimum while the UI requires eight. The client-side check is not a server security boundary; raise Supabase Auth's password minimum to eight before the pilot.
- The account/role migration and public-visibility hardening are applied, along with `private_personal_plans` (`20261221115451`), which adds authenticated, owner-only personal plans. Sources: [`migrations/20261221093037_meetugo_accounts_roles.sql`](migrations/20261221093037_meetugo_accounts_roles.sql), [`migrations/20261221094728_public_communities_only.sql`](migrations/20261221094728_public_communities_only.sql), and [`migrations/20261221115451_private_personal_plans.sql`](migrations/20261221115451_private_personal_plans.sql).

The frontend config in `app/supabase-config.js` includes the project URL and a **publishable** key. This key is intended to be visible in browser code. Access control depends on the database policies in the migration. A Supabase service-role/secret key must never be copied into the app, Git, or a client-side environment variable.

前端設定 `app/supabase-config.js` 含專案 URL 與 **publishable** 公開金鑰，這類金鑰可出現在瀏覽器程式碼中；資料存取安全仰賴 migration 中的資料庫政策。Supabase service-role／secret 金鑰不可複製到 App、Git 或瀏覽器環境變數。

## Role model / 權限設計

- **Member / 一般會員:** can create private personal plans visible only to their own account, read and join public communities, save or remove their own RSVP, and submit an organizer request. Every new plan requires sign-in.
- **Organizer / 主辦人:** has member permissions and can manage public communities/plans they created or are assigned to organize. Database RLS permits reading individual RSVP rows for managed communities, but the Alpha UI does not display an attendee roster yet.
- **Admin / 管理員:** can manage all communities/plans and approve or decline organizer-access requests.
- New registrations always get `member`; sign-up metadata cannot select a higher role. The app never updates the role column directly.
- Personal plans live in `personal_plans`, with owner-only RLS. Community activities live in `plans` and require organizer/admin permissions for the selected community.
- Individual RSVP rows are private to the person who responded and the relevant organizer/admin. Public counts expose only aggregate totals for active public activities.

- **一般會員：** 登入後可建立僅本人帳號可見的私人行程、讀取及加入公開社群、儲存或取消自己的 RSVP，並申請主辦人權限。建立任何行程都必須登入。
- **主辦人：** 除會員權限外，可管理自己建立或獲授主辦人身分的公開社群／計畫。資料庫 RLS 允許讀取所管理社群的個別 RSVP，但 Alpha 介面尚未顯示參加者名單。
- **管理員：** 可管理所有社群／計畫，並核准或婉拒主辦人申請。
- 新帳號一律為 `member`；註冊 metadata 不能指定較高權限，App 也不會直接更新 role 欄位。
- 私人行程存放於 `personal_plans`，僅擁有者可透過 RLS 存取；社群活動存放於 `plans`，需要所選社群的主辦人／管理員權限。
- 個別 RSVP 只對本人及相關主辦人／管理員可見；公開統計只回傳進行中的公開活動總數。

RLS is enabled on profiles, communities, community membership, plans, personal plans, RSVPs, and organizer requests. Sensitive actions use fixed-search-path `SECURITY DEFINER` functions with execute grants limited to the required roles. The browser only receives the publishable key; do not create or embed a service-role key for the static app.

所有資料表均啟用 RLS。敏感操作使用固定 `search_path` 的 `SECURITY DEFINER` 函式，並限制 execute 權限；靜態 App 只使用 publishable 公開金鑰，不建立或嵌入 service-role 金鑰。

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
- Vercel's current preview may require project membership. Do not describe it as a public or production launch until deployment protection and target are independently verified.

- 電子郵件確認保持啟用。Supabase 預設寄信可能只允許測試收件者且寄送量有限；公開試用前請設定專案專用 SMTP。目前開放註冊未啟用 CAPTCHA／防垃圾註冊挑戰，擴大存取前請先檢視濫用防護。
- 目前請勿使用真實參加者或敏感個資。App 尚未提供自助刪除／匯出帳號、私人邀請、聊天或完整內容管理／稽核工具。
- 擴大存取前，請用不同測試帳號驗證訪客、會員、主辦人與管理員的讀寫邊界。
- 目前 Vercel 預覽可能需要專案成員權限；未獨立確認存取保護與部署目標前，不可稱為公開或正式上線。
