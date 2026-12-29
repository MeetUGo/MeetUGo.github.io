# MeetUGo 目前狀況、未來規劃與交接紀錄

**狀態快照：2026-12-20** · **產品：Alpha 0.2** · Supabase 專案 `pvunezchqplpxkibhhoc` 已套用限定權限委派 version `20261225165913` 及社群報名 version `20261226044903`；既有簽到 migration `20261223150551` 維持不變。Vercel production 最新 deployment 為 `dpl_3ifmZhheqHLZF7Dxi5cK9QNntGLX`，READY／PROMOTED，來源 commit `269266ce44f0a615bbe73ad279f181e0d177a8ab`，位於 `meetugo-site` 專案（root `app`），正式網址為 `https://meetugo.com`，並包含 production Auth callback 正規化；既有社群活動發布／報名 UI 維持上線。先前獨立 QR-only release 為 deployment `dpl_2M4KPudG3ACnEL5m654RdZZ5a7TN`／commit `b26e5c9c60dc6d868835b39c07d577337afd6b35`；GitHub Pages run `51899803592` 僅將 QR footer overlay 發布至 `https://meetugo.github.io/`。報名 migration 在 UI 上線前已套用；本次部署沒有修改 Supabase schema。非自訂 `.vercel.app` production alias 仍受 SSO 保護；自訂網址路由已另行設定。瀏覽器 E2E 尚待完成。

> 這份紀錄是目前產品與工作脈絡的單一入口，供網站訪客、協作者及未來接手的 AI agent 參考。計畫中的功能不代表已實作或承諾交付；每次重要部署後應更新本頁與根目錄 `AGENTS.md`。

## 一句話

MeetUGo Alpha 0.2 已有社群同行計畫、行程編輯、好友 QR 邀請審核、好友限定行程、主辦人／社群管理、時區及市集／原生投票 UI。Supabase live 已套用簽到、限定權限委派與社群報名 migrations；主辦人出席簽到、獨立好友雙人社交簽到、限定權限委派及社群活動發布／正式報名 UI 均已在 Vercel production 上線。新社群活動預設草稿、須明確發布，可設定公開／成員／link visibility、客製問題及選擇審核；bearer link 可供檢視，報名需登入但不必加入社群。Telegram 聯絡 QR 已部署到 GitHub Pages 與 Vercel。瀏覽器 E2E 尚待驗證；舊 `.vercel.app` alias 仍受 SSO 保護，自訂正式網址則已設定完成。這仍是測試 Alpha，並非公開發行。付款、payout 與第三方 runtime 未開放；首個開發者帳號尚未確認。AI agent／MCP 仍是未來探索。

**部署狀態：**Arena branch `arena/5cfcb640-meetugo-github-io` 的社群活動發布／報名 UI 已於 Vercel production deployment `dpl_8YkFBqLRdMysScAwFh3Q7NZ5XXbN` 上線（READY／PROMOTED），來源 commit `116f940973d870b2ce3556d25e4d6d394a6c4e8a`，既有 `meetugo-site` 專案 root 為 `app/`。此 feature deployment 與先前 QR-only release `dpl_2M4KPudG3ACnEL5m654RdZZ5a7TN`／commit `b26e5c9c60dc6d868835b39c07d577337afd6b35` 分開；QR release 僅在既有 Alpha 加入 Telegram footer。GitHub Pages run `51899803592` 仍是從 `main` 僅覆蓋 QR footer 的獨立部署。報名 migration 先前已套用，本次 UI 上線沒有額外修改 schema。`https://meetugo.vercel.app` 仍受 SSO 保護。Production 頁面與報名 module smoke check 通過；瀏覽器 E2E 尚待驗證。

**正式網域／Auth 更新（2026-12-20）：** Supabase Auth `site_url` 已設為 `https://meetugo.com`；redirect allowlist 包含兩個自訂主機、既有 Vercel production／preview aliases、本機測試及目前 Arena previews。Vercel 已將 DNS 驗證完成的 apex 設為正式主機，`www.meetugo.com` 以 HTTP 308 永久轉址至 apex，且 DNS 狀態沒有 misconfiguration。Production deployment `dpl_3ifmZhheqHLZF7Dxi5cK9QNntGLX` 已 READY／PROMOTED，來源 commit `269266ce44f0a615bbe73ad279f181e0d177a8ab`；此版本會將正式 alias 的 Auth callback 與分享／邀請網址導向 apex，並保留 preview／本機 origin。Supabase email template 仍先導向 `{{ .ConfirmationURL }}`（Supabase 驗證端點，再 redirect 回站）；自訂 SMTP 未設定，因此實際寄信與瀏覽器 Auth E2E 尚未驗證。

## 目前分支功能（社群報名 UI 已上線；瀏覽器 E2E 待測）

目前分支包含社群活動發布與正式報名：活動預設草稿，須主辦人明確發布／取消發布；可設定公開、僅社群成員或私密連結。有效 bearer token 可匿名檢視連結活動，正式報名需登入 MeetUGo，但不必加入社群。表單支援最多 20 個活動專屬問題及可選主辦人審核，並有受限權限的報名名單／審核流程。社群活動使用正式報名而非舊的社群 RSVP；揪伴活動 RSVP 與其他非社群流程維持原有行為。UI 已於 Vercel production deployment `dpl_8YkFBqLRdMysScAwFh3Q7NZ5XXbN` 上線（READY／PROMOTED），來源 commit `116f940973d870b2ce3556d25e4d6d394a6c4e8a`，專案 root `app/`；先前 QR-only release 保持獨立。

社群報名 migration `20261226044903_community_activity_publication_visibility_registration.sql` 先前已套用至 live Supabase，version `20261226044903`，當時違反先前不得套用的指示而誤套用。未獲明確授權前，不要重新套用、回滾或更改 production schema。本次 UI 部署使用既有 schema，沒有修改 Supabase schema。Live 檢查確認報名資料表 RLS、browser roles 無直接 SELECT、匿名 bearer link 查詢、僅登入者可送出報名，且新活動預設 draft。先前唯讀彙總查詢在當時未發現 migration 後建立的社群活動／舊 RSVP，報名及分享連結資料表也為 0 筆。舊快取 client 可能仍需重新載入才能使用新的發布／報名流程。Production 頁面與報名 module smoke check 通過；瀏覽器 E2E 與更完整的 role/RLS 驗證尚待完成。Telegram QR `https://t.me/tg_021up` 已在兩個網站頁尾上線；簽到 migration `20261223150551` 維持不變。

## 目前已完成

- **網站分工：**GitHub Pages 提供產品介紹、研究與本路線圖；Vercel 托管獨立的 `app/` Alpha。
- **同行流程與時區：**探索已核准社群、建立個人私人行程或公開活動、表達參加意願、查看自己的行程；事件／售票連結仍回到原平台。建立行程可選 IANA 時區；登入者開啟建立表單時，預設才會透過 ipapi.co 依網路 IP 推估。該服務會收到請求 IP，App 只讀取時區結果、不儲存 IP；VPN／行動網路路由可能影響推估，查詢失敗則回退至瀏覽器／設備時區，使用者也可手動更改。日期時間輸入會依所選行程時區轉換；活動卡、管理活動與同行者詳情仍依行程時區顯示並標示偏移量，不會轉成瀏覽者所在地時區。DST 不存在的本地時間會拒絕；重複時間採較早的一次。舊資料無法還原來源時區，明確以 UTC 為 fallback。
- **社群管理：**主辦人及管理員使用獨立管理工作區，可管理多個有權限的社群；各社群有獨立詳情網址與活動清單。個人行程及社群探索不與管理清單混在一起。
- **限定權限委派（Supabase 與 Vercel production 均已上線）：**包含七種社群權限（`edit_community`、`manage_members`、`manage_activities`、`view_rsvps`、`manage_tools`、`manage_polls`、`manage_checkin`）及四種活動權限（`edit_activity`、`view_rsvps`、`manage_polls`、`manage_checkin`）。完整主辦人／管理員權限不變。個人邀請須以符合的已驗證 email 接受；僅完整社群管理者可建立活動委派邀請，且可指定另一個 active 社群。目標社群管理者須在該社群 active 時接受；目標轉為非 active 時會停用該委派。連結 30 天到期、可撤銷，須私下複製分享，MeetUGo 不寄邀請 email。RLS／guarded RPC 保護社群編輯、移除成員、活動操作、簽到、投票、RSVP 及名單權限。`edit_community` 委派者可修改待審／婉拒社群資料；其他委派社群操作須社群 active。Supabase version `20261225165913` 已套用，live 檢查確認 manager_invitations RLS 及預期 helper/RPC 定義與 manager policies。Vercel production deployment `dpl_B3nVNtAarS7UxUUPttsbknhXHGUD` 已 READY／PROMOTED，來源 commit `60318cd5cd5f0380e5a88e85fa63d59f18e4692c`。本機檢查通過 Node 測試 92/92、app/test/builder JavaScript 語法、`git diff --check` 及 pglast 解析 81 statements。瀏覽器 E2E 尚待完成。
- **帳號與審核：**Supabase Auth/Postgres/RLS；會員可申請主辦人權限，管理員可審核申請與新社群；新社群先待審核，核准前不公開、不開放加入，也不能發布社群活動。已核准社群的公開資料變更會重新送審。
- **URL 權限：**`?view=manage&community=<id>` 的 ID 只是定位資料，不是權限。訪客／未受委派會員不能進入管理頁；主辦人只能管理自己建立或明確指派的社群；管理員可管理專案內社群。委派者只會取得登入帳號已授權的特定社群／活動範圍。未授權 ID 會拒絕存取，不以是否存在來洩漏資料。資料庫 RLS 才是最終權限邊界。
- **已套用的最新 migrations：**社群活動發布／報名 migration 已套用至 Supabase 專案 `meetugo-alpha`（`pvunezchqplpxkibhhoc`），version `20261226044903`；對應 UI 已於 Vercel production deployment `dpl_8YkFBqLRdMysScAwFh3Q7NZ5XXbN` 上線（READY／PROMOTED）。此 migration 是先前違反限制而誤套用；本次 UI 部署未重複套用，也未修改 schema。未獲明確授權前不得變更或回滾 production schema。限定權限委派為 version `20261225165913`；既有簽到 migration `20261223150551` 維持不變。
- **主辦人工具市集與投票（已在 production）：**工具工作區、開發者申請／管理員審核、市集 listing 與免費原生人物／項目投票均已實作。只有免費原生投票工具可安裝；付費結帳、payout 與第三方 runtime 未開放。投票支援單／多選與截止時間，結果採匿名彙總、不公開投票者身份。既有 main baseline production release 已包含此 UI；首個開發者帳號尚未指派。
- **QR 簽到功能（已在 production）：** Migration 已為既有及新社群預裝 `activity-check-in`。針對 active 社群的已發布活動，主辦人可開啟／關閉簽到、掃描參加者現有好友 QR，並查看或移除名單；登入會員只看得到自己的出席狀態。簽到與 RSVP 分開，沒有主辦人分享的簽到 QR／連結，也不允許成員自行簽到。私人／好友限定行程與揪伴活動不在此主辦人工具範圍。好友頁另提供符合資格共同活動的雙人社交簽到：尚未成為好友時可送出好友邀請並於核准後重掃；已是好友則須經掃描者同意後一起簽到。社交簽到不屬於主辦人工具，也不建立活動 QR。Schema 與 UI 都已 live；瀏覽器 E2E 待完成。
- **行程編輯（既有 production）：**個人行程擁有者、同行活動建立者／管理者、社群管理者及本機建立行程可原地編輯，不會建立副本；表單會預填原資料並保留行程時區。所需 grant migration 已套用；瀏覽器 E2E 尚未執行。
- **部署：**主辦人出席簽到與好友社交簽到 release 已於 main merge commit `abf3b98` 後升至 Vercel production，狀態 READY／PROMOTED。限定權限管理委派也已於 production deployment `dpl_B3nVNtAarS7UxUUPttsbknhXHGUD` 上線（READY／PROMOTED，來源 commit `60318cd5cd5f0380e5a88e85fa63d59f18e4692c`）。Production alias `https://meetugo.vercel.app` 仍受 SSO 保護；這不是公開發行。
- **既有簽到 release 檢查：**當時 `node --test tests/*.test.js` 為 79/79；app/test JavaScript 與 `git diff --check` 通過。Stub Supabase objects 的本機 PGlite 測試不代表 live security；另有 live query 驗證簽到 migration、RLS/grants、scoped RPC、預裝及新社群 trigger。瀏覽器 E2E 尚待完成。
- **限定權限委派 release 檢查：**`node --test tests/*.test.js` 通過 92/92；app/tests/direct builder JavaScript 語法、`git diff --check` 與 pglast 解析 81 SQL statements 均通過。Supabase live 檢查確認 version `20261225165913`、manager invitations RLS 及預期 helper/RPC 定義與 policies。Vercel deployment `dpl_B3nVNtAarS7UxUUPttsbknhXHGUD` 為 READY／PROMOTED。瀏覽器 E2E 尚待完成。

## 尚未完成／限制

- **社群報名驗證：**migration 與相符 UI 已上線，production deployment 為 READY／PROMOTED；本次 release 未修改 Supabase schema。瀏覽器 E2E 與更完整的 role/RLS 驗證尚待確認草稿／發布、公開／成員／連結權限、bearer link、不加入社群即可報名、答案隱私、審核決定，以及揪伴 RSVP 等非社群流程維持不變。僅使用測試帳號／資料；Vercel SSO 仍啟用。
- 限定權限委派 migration 已在 Supabase 以 version `20261225165913` 套用，委派 UI 仍在 Vercel production。邀請接受、到期／撤銷、全部權限、依社群狀態限制編輯與跨範圍 ID 的瀏覽器 E2E 尚待驗證。不可修改上線簽到 migration。
- 尚未以獨立的訪客、會員、主辦人、非擁有主辦人、管理員及委派會員帳號完整跑過瀏覽器端到端權限測試。委派功能須測試已驗證 email 接受、另一社群接受、到期／撤銷、待審／婉拒時僅限編輯、移除成員、每種活動權限，以及跨範圍 ID 測試。另須測試偽造／過期社群 ID、活動寫入、行程時區表單（包含 IP 推估與 fallback）、跨時區檢視及真實同行者 RPC 流程。
- 電子郵件確認及密碼重設流程仍待瀏覽器驗證；正式 SMTP、速率限制與防濫用措施也需檢查。開放註冊目前沒有 CAPTCHA。Supabase Auth 回報的密碼最低長度是 6 字元，介面要求 8 字元；需修正並驗證伺服器端設定。第一位管理員由專案擁有者手動指派。
- 好友 QR 邀請、收件者核准／拒絕與好友限定行程已實作；尚缺完整封鎖／檢舉／關係撤銷流程、聊天、通知、私人社群、帳號刪除／資料匯出、完整內容審核工具與外部行事曆同步。首個開發者帳號尚未設定；使用者帳號身份未確認前不可寫入 UUID 或預先核准。
- 新增及讀取真實個人資料前，先完成隱私、資料保留、封鎖／檢舉、刪除與匯出規則；目前只用測試資料。
- MeetUGo 不售票、不處理付款。市場規模、營收、轉換率與時程仍是提案假設，沒有被此 Alpha 驗證。

## 建議未來規劃（順序是建議，不是交付承諾）

**上線狀態（社群活動發布／報名）：**UI 已於 Vercel production deployment `dpl_8YkFBqLRdMysScAwFh3Q7NZ5XXbN` 上線（READY／PROMOTED），來源 commit `116f940973d870b2ce3556d25e4d6d394a6c4e8a`；migration `20261226044903` 先前已套用，本次未修改 schema。下一步以授權測試帳號執行發布、可見性、bearer link、不加入社群即可報名，以及審核／隱私的瀏覽器 E2E。

**上線狀態（限定權限委派）：** Supabase migration version `20261225165913` 已套用，UI 已於 Vercel production deployment `dpl_B3nVNtAarS7UxUUPttsbknhXHGUD` 上線（READY／PROMOTED）。下一步使用獨立測試帳號執行邀請接受／到期／撤銷、每種社群／活動權限、跨範圍 ID、待審／婉拒僅限編輯，以及既有簽到與社交簽到的瀏覽器 E2E。管理者身份確認前，不要設定首位開發者。

1. **P0｜角色與 IDOR 權限驗證：**用不同帳號測試訪客、一般會員、社群成員、社群主辦人、非擁有主辦人、管理員及個人／社群委派者。限定權限委派 migration 已於 Supabase 以 version `20261225165913` 套用；以不同測試帳號檢查邀請接受／撤銷、到期、每項權限及跨範圍 ID。驗證 RLS 與 UI 一致，未核准社群／活動對公眾不可見；未授權的 `community` ID 不應回傳名稱、狀態、活動或私人欄位。
2. **P0｜帳號與濫用防護：**測試註冊、確認信、重設密碼、登出及跨裝置；設定可靠 SMTP、伺服器端密碼政策、註冊防濫用及操作稽核。
3. **P1｜安全與帳號生命週期：**補齊既有好友關係的撤銷、封鎖、檢舉與可見性；設計資料刪除／匯出及最小留存政策。市集付費、payout、第三方 runtime 仍須先完成風險評估。先把權限與安全規則寫成測試，再擴大功能。
4. **P1｜小規模人工試用：**先選一個城市和少數社群，衡量會員是否建立計畫、是否多人承諾出席、實際出席與再次發起；不要先把提案中的舊數字當成 KPI。
5. **P2｜行事曆互通及 AI agent 工具探索：**先穩定 API 與權限模型，再評估外部行事曆同步或 MCP。未完成威脅模型、同意流程及測試前，不要開放 agent 寫入使用者資料。

## 未來可能的 MCP：AI agent 管理行程與好友關係

MCP（Model Context Protocol）可以作為日後讓使用者授權的 AI agent 連接 MeetUGo 的一種介面；**目前沒有 MCP server，也沒有 agent 可操作帳號或資料的功能**。可能的工具包括：查詢自己可見的行程、建立或修改行程、管理行程回應，以及在使用者明確同意後處理好友邀請／關係。這些只是假設，需先驗證使用者需求及風險。

若要實作，安全底線應包括：

- 採用 OAuth／短效、可撤銷、細粒度 scope；預設唯讀，寫入權限由使用者另行授權。絕不把 Supabase service-role key 或其他伺服器祕密交給模型／agent。
- 每次工具呼叫都以登入者身份在伺服器端驗證；重新套用同一套 RLS、社群角色、好友關係與資料可見性規則。URL ID、工具參數或 agent 自述角色一律不是權限證明。
- 建立、修改、刪除行程，或送出／接受好友邀請等有副作用的動作，先呈現操作內容並取得使用者確認；提供撤銷、速率限制與可稽核紀錄。
- 不讓 agent 讀取未分享的私人行程、聯絡資訊、好友清單或出席者資料；不得藉由摘要、批次工具或錯誤訊息繞過使用者同意。
- 先做唯讀原型與威脅模型，再逐項開放寫入工具；可將行程管理和好友關係拆成不同 scope，並支援使用者隨時撤銷。

## 接手 AI agent 的工作方式

1. 先讀根目錄的 `AGENTS.md`、本頁，以及 `app/README.md`、`supabase/README.md`，再檢查目前 branch、Git 狀態、migration 清單及 Vercel 最新 deployment；不要只依賴舊對話摘要。
2. 以資料庫 RLS 作為授權事實來源；前端權限檢查只改善體驗。未經明確確認，不要套用破壞性資料庫變更、修改生產資料或將 preview promotion 到 production。
3. 做完重要功能、migration 或部署後，更新 `AGENTS.md`、本頁及 Alpha build log 的「已完成／待驗證／下一步」，並註明 commit、migration version、deployment 狀態與尚未測試的內容。

## 主要位置

- `app/index.html`、`app/app.js`：Alpha 介面、行程／社群流程與路由。
- `app/organizer-tools.js`：主辦人工具市集、開發者工作區、活動投票及原生活動簽到介面。
- `app/time-zones.js`：IANA 時區偵測、牆上時間與時間點轉換、DST 處理及格式化。
- `app/community-access.js`：前端管理路由的角色／社群存取判斷；後端 RLS 仍為最終防線。
- `app/delegations.js`：權限 allowlist、委派能力 helper，以及 active／pending／declined 社群狀態處理。
- `supabase/migrations/20261225165913_scoped_manager_delegation.sql`：限定權限管理委派已於 Supabase 以 version `20261225165913` 套用；不可修改上線簽到 migration。
- `app/plan-editor.js`：行程類型與編輯資格判斷；前端權限檢查不能取代 RLS。
- `app/backend.js`：Supabase workspace 讀寫，包含行程更新。
- `supabase/migrations/`：版本化資料庫政策與 schema；最新已套用 version 為限定權限委派 `20261225165913`。主辦人簽到 migration `20261223150551_20261223121500_activity_checkin_preinstalled.sql` 維持已套用且未變更。
- `app/progress.html`、`app/progress.js`：Alpha build log 與驗證狀態。
- `tests/`：Node 測試；執行 `node --test tests/*.test.js`。
