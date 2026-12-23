# MeetUGo 目前狀況、未來規劃與交接紀錄

**狀態快照：2026-12-20** · **產品：Alpha 0.2** · **Supabase live 專案 `pvunezchqplpxkibhhoc` 已套用 migration version `20261223150551`；RLS、browser-role grants、六個 scoped RPC、既有社群預裝及新社群 trigger 均已驗證。此 feature branch 的 Vercel Preview 為 READY／STAGED；production 仍提供 `main` commit `90be54d6`，待合併及升版。**

> 這份紀錄是目前產品與工作脈絡的單一入口，供網站訪客、協作者及未來接手的 AI agent 參考。計畫中的功能不代表已實作或承諾交付；每次重要部署後應更新本頁與根目錄 `AGENTS.md`。

## 一句話

MeetUGo Alpha 0.2 已有社群同行計畫、行程編輯、好友 QR 邀請審核與好友限定行程、主辦人／社群管理，以及行程時區功能；市集與原生投票 UI 已在 production。Supabase live 已套用並驗證簽到 migration；本 branch 新增主辦人出席簽到及獨立的好友雙人社交簽到 UI。Vercel Preview 為 READY／STAGED，但 production 仍提供 `main` commit `90be54d6`，待本 branch 合併及升版。瀏覽器 E2E 尚待驗證。付款、payout、第三方 runtime 未開放；首個開發者帳號尚未確認。AI agent / MCP 仍是未來探索。

## 目前已完成

- **網站分工：**GitHub Pages 提供產品介紹、研究與本路線圖；Vercel 托管獨立的 `app/` Alpha。
- **同行流程與時區：**探索已核准社群、建立個人私人行程或公開活動、表達參加意願、查看自己的行程；事件／售票連結仍回到原平台。建立行程可選 IANA 時區；登入者開啟建立表單時，預設才會透過 ipapi.co 依網路 IP 推估。該服務會收到請求 IP，App 只讀取時區結果、不儲存 IP；VPN／行動網路路由可能影響推估，查詢失敗則回退至瀏覽器／設備時區，使用者也可手動更改。日期時間輸入會依所選行程時區轉換；活動卡、管理活動與同行者詳情仍依行程時區顯示並標示偏移量，不會轉成瀏覽者所在地時區。DST 不存在的本地時間會拒絕；重複時間採較早的一次。舊資料無法還原來源時區，明確以 UTC 為 fallback。
- **社群管理：**主辦人及管理員使用獨立管理工作區，可管理多個有權限的社群；各社群有獨立詳情網址與活動清單。個人行程及社群探索不與管理清單混在一起。
- **帳號與審核：**Supabase Auth/Postgres/RLS；會員可申請主辦人權限，管理員可審核申請與新社群；新社群先待審核，核准前不公開、不開放加入，也不能發布社群活動。已核准社群的公開資料變更會重新送審。
- **URL 權限：**`?view=manage&community=<id>` 的 ID 只是定位資料，不是權限。訪客／一般會員不能進入管理頁；主辦人只能管理自己建立或明確指派的社群；管理員可管理專案內社群。未授權 ID 會拒絕存取，不以是否存在來洩漏資料。資料庫 RLS 才是最終權限邊界。
- **已套用的最新 migration：** Supabase 專案 `meetugo-alpha`（`pvunezchqplpxkibhhoc`）記錄簽到 migration version `20261223150551`。Live 檢查確認 `activity_checkin_sessions`、`activity_checkins`、`social_activity_checkins` 均啟用 RLS；`anon` 與 `authenticated` 沒有資料表直接 grants，authenticated 可執行六個 scoped RPC。`activity-check-in` 工具已發布並安裝到既有社群（1/1），新社群 trigger 也存在。
- **主辦人工具市集與投票（已在 production）：**工具工作區、開發者申請／管理員審核、市集 listing 與免費原生人物／項目投票均已實作。只有免費原生投票工具可安裝；付費結帳、payout 與第三方 runtime 未開放。投票支援單／多選與截止時間，結果採匿名彙總、不公開投票者身份。最新 `main` production 版本包含此 UI；首個開發者帳號尚未指派。
- **QR 簽到功能（live schema 已套用、UI 待升版）：** Migration 已為既有及新社群預裝 `activity-check-in`。針對 active 社群的已發布活動，主辦人可開啟／關閉簽到、掃描參加者現有好友 QR，並查看或移除名單；登入會員只看得到自己的出席狀態。簽到與 RSVP 分開，沒有主辦人分享的簽到 QR／連結，也不允許成員自行簽到。私人／好友限定行程與揪伴活動不在此主辦人工具範圍。好友頁另提供符合資格共同活動的雙人社交簽到：尚未成為好友時可送出好友邀請並於核准後重掃；已是好友則須經掃描者同意後一起簽到。社交簽到不屬於主辦人工具，也不建立活動 QR。Schema 與 grants 已 live；UI 在 READY／STAGED 的 branch Preview，production 升版及瀏覽器 E2E 待完成。
- **行程編輯（既有 production）：**個人行程擁有者、同行活動建立者／管理者、社群管理者及本機建立行程可原地編輯，不會建立副本；表單會預填原資料並保留行程時區。所需 grant migration 已套用；瀏覽器 E2E 尚未執行。
- **部署：** 目前 production deployment `dpl_FJVpBqdswiFHFXqN2DbmCdGxC9K7` 由 `main` commit `90be54d6f397ffe045afe4ff7337ab6ea597f3af` 建置，狀態 READY／PROMOTED，包含市集／投票 UI。簽到 feature branch 已有 READY／STAGED 的 Vercel Preview，UI 尚未進入 production alias。`.vercel.app` 網域仍受 SSO 保護；這不是公開發行。
- **目前 branch 已跑過的自動檢查：** `node --test tests/*.test.js` 為 78/78；已變更的 app/test JavaScript 通過 `node --check`，`git diff --check` 通過。本機 PGlite smoke test 使用 stub Supabase objects，不能代表 live security。另以 live query 驗證 migration version、三張啟用 RLS 且沒有 browser-role 直接 grants 的資料表、六個 scoped RPC、既有社群預裝與新社群 trigger。瀏覽器 E2E 及 production UI 升版仍待完成。

## 尚未完成／限制

- 尚未以獨立的訪客、會員、主辦人、非擁有主辦人及管理員帳號完整跑過瀏覽器端到端權限測試；尤其要測試偽造／過期社群 ID、待審核／婉拒／重新送審及活動寫入。行程時區表單（包含 IP 推估與 fallback）、跨時區檢視及真實同行者 RPC 流程也尚未做瀏覽器 E2E 驗證。
- 電子郵件確認及密碼重設流程仍待瀏覽器驗證；正式 SMTP、速率限制與防濫用措施也需檢查。開放註冊目前沒有 CAPTCHA。Supabase Auth 回報的密碼最低長度是 6 字元，介面要求 8 字元；需修正並驗證伺服器端設定。第一位管理員由專案擁有者手動指派。
- 好友 QR 邀請、收件者核准／拒絕與好友限定行程已實作；尚缺完整封鎖／檢舉／關係撤銷流程、聊天、通知、私人社群、帳號刪除／資料匯出、完整內容審核工具與外部行事曆同步。首個開發者帳號尚未設定；使用者帳號身份未確認前不可寫入 UUID 或預先核准。
- 新增及讀取真實個人資料前，先完成隱私、資料保留、封鎖／檢舉、刪除與匯出規則；目前只用測試資料。
- MeetUGo 不售票、不處理付款。市場規模、營收、轉換率與時程仍是提案假設，沒有被此 Alpha 驗證。

## 建議未來規劃（順序是建議，不是交付承諾）

**上線狀態：** 使用者已授權發布。Supabase migration 已套用並驗證，feature branch Preview 為 READY／STAGED。將本 branch 合併至 `main`，確認 production deployment 後，再以測試帳號執行瀏覽器 E2E，涵蓋主辦人 QR 掃描、名單隱私／移除、好友邀請與雙人社交簽到、市集／投票。管理者身份確認前，不要設定首位開發者。

1. **P0｜角色與 IDOR 權限驗證：**用不同帳號測試訪客、一般會員、社群成員、社群主辦人、非擁有主辦人及管理員。驗證 RLS 與 UI 一致，未核准社群／活動對公眾不可見；未授權的 `community` ID 不應回傳名稱、狀態、活動或私人欄位。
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
- `app/plan-editor.js`：行程類型與編輯資格判斷；前端權限檢查不能取代 RLS。
- `app/backend.js`：Supabase workspace 讀寫，包含行程更新。
- `supabase/migrations/`：版本化資料庫政策與 schema；最新已套用 migration 為 `20261223105528_organizer_tools_marketplace_voting.sql`。
- `app/progress.html`、`app/progress.js`：Alpha build log 與驗證狀態。
- `tests/`：Node 測試；執行 `node --test tests/*.test.js`。
