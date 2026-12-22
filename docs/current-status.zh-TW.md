# MeetUGo 目前狀況、未來規劃與交接紀錄

**狀態快照：2026-12-20** · **產品：Alpha 0.2** · **行程時區已部署至 Vercel production（`38fdaf0`）；正式 alias 仍受 Vercel SSO 保護，並非公開上線**

> 這份紀錄是目前產品與工作脈絡的單一入口，供網站訪客、協作者及未來接手的 AI agent 參考。計畫中的功能不代表已實作或承諾交付；每次重要部署後應更新本頁與根目錄 `AGENTS.md`。

## 一句話

MeetUGo Alpha 0.2 已有可執行的社群同行計畫流程、Supabase 帳號與資料庫權限、主辦人及社群審核、獨立社群管理工作區，以及已部署的行程時區選擇、儲存與依行程時區顯示。接下來先驗證真實角色、時區及深連結權限，再做小規模試用；好友關係及 AI agent / MCP 都是未來探索，不在目前產品中。

## 目前已完成

- **網站分工：**GitHub Pages 提供產品介紹、研究與本路線圖；Vercel 托管獨立的 `app/` Alpha。
- **同行流程與時區：**探索已核准社群、建立個人私人行程或公開活動、表達參加意願、查看自己的行程；事件／售票連結仍回到原平台。建立行程可選 IANA 時區；登入者開啟建立表單時，預設才會透過 ipapi.co 依網路 IP 推估。該服務會收到請求 IP，App 只讀取時區結果、不儲存 IP；VPN／行動網路路由可能影響推估，查詢失敗則回退至瀏覽器／設備時區，使用者也可手動更改。日期時間輸入會依所選行程時區轉換；活動卡、管理活動與同行者詳情仍依行程時區顯示並標示偏移量，不會轉成瀏覽者所在地時區。DST 不存在的本地時間會拒絕；重複時間採較早的一次。舊資料無法還原來源時區，明確以 UTC 為 fallback。
- **社群管理：**主辦人及管理員使用獨立管理工作區，可管理多個有權限的社群；各社群有獨立詳情網址與活動清單。個人行程及社群探索不與管理清單混在一起。
- **帳號與審核：**Supabase Auth/Postgres/RLS；會員可申請主辦人權限，管理員可審核申請與新社群；新社群先待審核，核准前不公開、不開放加入，也不能發布社群活動。已核准社群的公開資料變更會重新送審。
- **URL 權限：**`?view=manage&community=<id>` 的 ID 只是定位資料，不是權限。訪客／一般會員不能進入管理頁；主辦人只能管理自己建立或明確指派的社群；管理員可管理專案內社群。未授權 ID 會拒絕存取，不以是否存在來洩漏資料。資料庫 RLS 才是最終權限邊界。
- **已套用的最新 migration：**Supabase 專案 `meetugo-alpha` 已在行程時區 migration `20261222033501_plan_time_zones.sql` 後套用 `20261222063502_plan_edit_community_assignment.sql`。新 migration 只授予 `authenticated` 更新 `plans.community_id` 欄位；live 檢查確認 authenticated 可更新、anon 不可更新，既有 `plans_update_by_community_manager` RLS policy 仍有效。
- **行程編輯（已部署）：**個人行程擁有者、同行活動建立者／管理者、社群管理者及本機建立行程可原地編輯，不會建立副本；表單會預填原資料（來源連結、社群、日期時間與 IANA 時區），並保留行程時區顯示行為。所需 grant migration 已套用；瀏覽器 E2E 尚未執行。
- **部署：**目前 Vercel production deployment 狀態為 READY／PROMOTED，已包含最初加入於 commit `f4167751a073ba84c2ea258d9a1fe93c9764b59d` 的行程編輯；`https://meetugo.vercel.app` production alias 已指向此 deployment。`.vercel.app` 網域仍有 SSO 保護；這不等於公開發布。
- **已跑過的自動檢查：**所有 `app/*.js` 通過 `node --check`；22 項 Node 測試全數通過；migration SQL 解析成功；文件建置及 `git diff --check` 通過。live 欄位授權及既有 RLS policy 已驗證；瀏覽器 E2E 尚未驗證。

## 尚未完成／限制

- 尚未以獨立的訪客、會員、主辦人、非擁有主辦人及管理員帳號完整跑過瀏覽器端到端權限測試；尤其要測試偽造／過期社群 ID、待審核／婉拒／重新送審及活動寫入。行程時區表單（包含 IP 推估與 fallback）、跨時區檢視及真實同行者 RPC 流程也尚未做瀏覽器 E2E 驗證。
- 電子郵件確認及密碼重設流程仍待瀏覽器驗證；正式 SMTP、速率限制與防濫用措施也需檢查。開放註冊目前沒有 CAPTCHA。Supabase Auth 回報的密碼最低長度是 6 字元，介面要求 8 字元；需修正並驗證伺服器端設定。第一位管理員由專案擁有者手動指派。
- 尚未實作好友圖譜／好友邀請、聊天、通知、私人社群、帳號刪除／資料匯出、完整檢舉與內容審核工具，亦沒有外部行事曆同步。
- 新增及讀取真實個人資料前，先完成隱私、資料保留、封鎖／檢舉、刪除與匯出規則；目前只用測試資料。
- MeetUGo 不售票、不處理付款。市場規模、營收、轉換率與時程仍是提案假設，沒有被此 Alpha 驗證。

## 建議未來規劃（順序是建議，不是交付承諾）

1. **P0｜角色與 IDOR 權限驗證：**用不同帳號測試訪客、一般會員、社群成員、社群主辦人、非擁有主辦人及管理員。驗證 RLS 與 UI 一致，未核准社群／活動對公眾不可見；未授權的 `community` ID 不應回傳名稱、狀態、活動或私人欄位。
2. **P0｜帳號與濫用防護：**測試註冊、確認信、重設密碼、登出及跨裝置；設定可靠 SMTP、伺服器端密碼政策、註冊防濫用及操作稽核。
3. **P1｜安全與帳號生命週期：**定義好友／關係邀請的同意、取消、封鎖、檢舉與可見性；設計資料刪除／匯出及最小留存政策。先把權限與安全規則寫成測試，再做 UI。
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
- `app/time-zones.js`：IANA 時區偵測、牆上時間與時間點轉換、DST 處理及格式化。
- `app/community-access.js`：前端管理路由的角色／社群存取判斷；後端 RLS 仍為最終防線。
- `app/plan-editor.js`：行程類型與編輯資格判斷；前端權限檢查不能取代 RLS。
- `app/backend.js`：Supabase workspace 讀寫，包含行程更新。
- `supabase/migrations/`：版本化資料庫政策與 schema；最新已套用 migration 為 `20261222063502_plan_edit_community_assignment.sql`。
- `app/progress.html`、`app/progress.js`：Alpha build log 與驗證狀態。
- `tests/`：Node 測試；執行 `node --test tests/*.test.js`。
