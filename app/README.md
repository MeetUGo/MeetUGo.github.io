# MeetUGo Alpha 0.2 / MeetUGo Alpha 0.2

This is the runnable product build, separate from the static bilingual project overview and proposal archive. This branch integrates an early Supabase-backed account and shared-community flow, and the matching Supabase Auth/schema configuration exists. Browser sign-up, email delivery, and end-to-end permissions have not yet been tested; verify the Vercel preview's revision and access before testing. This is a test Alpha—not a production launch.

這是獨立於雙語介紹網站與提案資料的可執行產品版本。本分支已整合 Supabase 帳號與共享社群初步流程，Supabase Auth／schema 設定也已建立；瀏覽器註冊、郵件寄送及端對端權限尚未測試。部署此分支前，目前 Vercel 預覽仍提供舊版。這是測試 Alpha，並非正式上線。

## Local run / 本機執行

From the repository root / 在專案根目錄執行：

```bash
python3 -m http.server 4175 --bind 0.0.0.0 --directory app
```

Open `http://localhost:4175/`. The app uses no local build step. Sign-in loads the pinned Supabase JavaScript SDK from `esm.sh` in the browser and talks directly to Supabase. If the SDK or network is unavailable, the browser-local demo remains available.

開啟 `http://localhost:4175/`。本版本不需要本機建置。登入功能會在瀏覽器載入固定版本的 Supabase JavaScript SDK，並直接連線至 Supabase；若 SDK 或網路不可用，仍可使用本機示範。

## Implemented in this branch / 本分支已整合（尚未端對端驗證）

These flows are wired in the frontend and correspond to the configured Supabase project/schema, but have not yet been verified in a browser with separate accounts.

以下流程已接入前端與 Supabase 專案／schema，但尚未在瀏覽器使用不同帳號完成驗證。

- Email/password sign-up, email confirmation, sign-in, password reset, and sign-out. New accounts start as **members**.
- Every plan requires sign-in. Any member can create a private personal plan visible only to their account; members can also join public communities and save “Going” / “Looking for company” responses.
- Community activities are shared with a selected community and require organizer access. Members can request organizer access; an administrator approves requests. Organizers can create public communities and publish activities there; administrators can manage all shared content and review requests.
- Public pages can show aggregate response counts for community activities; individual responses and private plans are restricted by database RLS.
- Public event/ticket links can still prefill details where available. MeetUGo links back to the original provider; it does not sell tickets or process payment.
- The app and build log support English, Traditional Chinese, and Vietnamese. English is the fallback; browser-language detection and a manual selector are retained.
- Sample plans remain clearly labeled. Guest demo edits stay in the current browser.

- 支援電子郵件／密碼註冊、電子郵件確認、登入、重設密碼與登出；新帳號預設為**一般會員**。
- 建立任何行程都必須登入。一般會員可建立只對自己帳號可見的私人行程，也可加入公開社群並儲存「想去／找人同行」回應。
- 社群活動會分享給選定社群，需主辦人權限才能發布。會員可申請主辦人權限，由管理員核准；主辦人可建立公開社群並發布活動，管理員可管理共享內容及審核申請。
- 公開頁面可顯示社群活動的回應統計；個別回應與私人行程均受資料庫 RLS 限制。
- 可貼上既有活動或票務連結帶入可取得的資料；MeetUGo 只導回原平台，不售票、不處理付款。
- App 與開發紀錄支援英文、繁體中文、越南文；英文為預設回退語言，保留裝置語言偵測與手動切換。
- 示範計畫會明確標記；訪客示範操作只保存在目前瀏覽器。

## Roles / 帳號權限

| Role | Permissions |
| --- | --- |
| Member / 會員 | Create private account-only plans; browse public communities/activities, join public communities, save or remove a personal response, request organizer access. |
| Organizer / 主辦人 | Member permissions plus create/manage public communities and publish/manage activities in communities they organize. RLS permits reading RSVP rows in managed communities, but the Alpha UI does not display an attendee roster yet. |
| Admin / 管理員 | Manage all shared communities/plans and review organizer-access requests. |

Role checks are enforced by Postgres Row Level Security (RLS), not just by hiding buttons in the UI. Users cannot assign themselves organizer/admin roles. The first administrator must be bootstrapped by the project owner in Supabase; see [`../supabase/README.md`](../supabase/README.md).

權限由 Postgres Row Level Security（RLS）在資料庫端檢查，不只靠介面隱藏按鈕。使用者不能自行把自己升為主辦人或管理員。第一位管理員須由專案管理者在 Supabase 手動設定，請參閱 [`../supabase/README.md`](../supabase/README.md)。

## Data, privacy, and limits / 資料、隱私與限制

- Signed-in accounts, private personal plans, public communities/activities, memberships, and RSVPs are configured to use the dedicated Supabase project in Singapore (`ap-southeast-1`); browser and end-to-end behavior has not yet been verified. Guest users cannot create plans. Local demo content remains in browser Local Storage.
- The browser contains only the Supabase **publishable** key. Do not add a service-role/secret key to frontend code or Git. Database RLS restricts access to user-owned data and permitted organizer/admin actions.
- Email confirmation is enabled. The default Supabase email sender may be rate-limited or restricted; configure dependable SMTP before inviting a wider group. Open signup currently has no CAPTCHA/spam challenge, so keep this preview test-only and review abuse controls before wider access.
- The current Auth configuration reports a six-character password minimum while the UI requires eight. The browser check is not a security boundary; raise the server-side minimum to eight in Supabase Auth settings and verify it before a pilot.
- The initial administrator is assigned manually. Account deletion/export, private-community invitations, chat, notifications, and a full moderation workflow are not implemented. Do not enter sensitive or real attendee data.
- Vercel preview access may be restricted by project settings. A READY deployment does not imply that the preview is public or production-promoted.
- Event-page metadata is requested directly by the browser; providers may block cross-origin requests. Verify all imported details and purchase tickets only on the provider’s site.

- 已登入帳號、私人行程、公開社群／活動、成員資料與 RSVP 已設定使用新加坡區域的 Supabase 專案（`ap-southeast-1`），但瀏覽器及端對端行為尚未驗證。訪客不可建立行程；本機示範內容仍使用瀏覽器 Local Storage。
- 前端只包含 Supabase **publishable** 公開金鑰；不可把 service-role／secret 金鑰放入前端或 Git。資料庫 RLS 限制資料存取與主辦人／管理員操作。
- 已啟用電子郵件確認。Supabase 預設寄信可能受頻率或收件人限制；邀請更多人前應設定穩定的 SMTP。目前開放註冊尚未啟用 CAPTCHA／防垃圾註冊挑戰，擴大存取前請先檢視濫用防護，並僅將此預覽用於測試。
- 目前 Supabase Auth 回報的密碼最低長度為 6 字元，而介面要求 8 字元。前端檢查不能取代伺服器政策；試用前須在 Supabase Auth 設定伺服器端至少 8 字元並驗證。
- 第一位管理員需手動設定。目前尚未提供帳號刪除／匯出、私人社群邀請、聊天、通知與完整內容管理流程。請勿輸入敏感或真實參加者資料。
- Vercel 預覽版可能受專案存取設定限制；部署狀態 READY 不代表公開可訪或已升版正式環境。
- 活動頁 metadata 由瀏覽器直接請求，來源平台可能封鎖跨網域讀取。請再次核對帶入資訊，並只在來源平台購票。

## Backend and role migration / 後端與權限 migration

The account schema and RLS rules are in [`../supabase/migrations/20261221093037_meetugo_accounts_roles.sql`](../supabase/migrations/20261221093037_meetugo_accounts_roles.sql), public-only visibility hardening is in [`../supabase/migrations/20261221094728_public_communities_only.sql`](../supabase/migrations/20261221094728_public_communities_only.sql), and owner-only private plan storage is in [`../supabase/migrations/20261221115451_private_personal_plans.sql`](../supabase/migrations/20261221115451_private_personal_plans.sql). The latest migration is applied to the dedicated `meetugo-alpha` project. The public browser configuration is in `supabase-config.js`; it contains no database password or secret API key.

帳號 schema 與 RLS 規則位於 [`../supabase/migrations/20261221093037_meetugo_accounts_roles.sql`](../supabase/migrations/20261221093037_meetugo_accounts_roles.sql)，公開社群限制補強位於 [`../supabase/migrations/20261221094728_public_communities_only.sql`](../supabase/migrations/20261221094728_public_communities_only.sql)，僅擁有者可讀取的私人行程資料表位於 [`../supabase/migrations/20261221115451_private_personal_plans.sql`](../supabase/migrations/20261221115451_private_personal_plans.sql)。最新 migration 已套用至獨立的 `meetugo-alpha` 專案。前端公開設定在 `supabase-config.js`，不含資料庫密碼或 secret API key。
