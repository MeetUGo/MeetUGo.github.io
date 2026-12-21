> **編輯註記｜提案草稿**：本文取自使用者提供的 MeetUGo 2.0 ZIP，經整理供雙語閱讀；不是已批准的開發規格，也不代表產品已上線。市場、競品、營收、價格、法規、成本及時程等主張未在本次翻譯中逐項獨立核實，請視為來源陳述或待驗證假設。可與[研究來源索引](../research-sources.md)及[策略評估](../strategy.zh-TW.md)交叉閱讀。

# 03 — 新產品架構：MeetUGo 2.0

## 1. 定位

> **社區驅動的社交行程表（Community-first Social Calendar）**
> 你參加的社區，定義你的行程；每個活動旁邊，都寫著「社區裡有誰想跟你一起去」。

### 我們不是（Negative list）

| 不是 | 理由 |
|------|------|
| 活動 listing 網站 | 上架已商品化；發現佔 Eventbrite 銷量僅 1/4 |
| 另一個 Luma | Luma 的活動頁+RSVP 已是標配，正面打不贏 |
| 朋友排程 App（Howbout 類） | 封閉迴圈、無發現；但它們證明了「空檔疊圖」需求 |
| 全功能社群聊天室 | 輸給 LINE 群 / Discord；聊天只是活動的附屬 |

### 我們是（Positive list）

1. **社區 = 發現的單位**：你加入的社區（社團、俱樂部、公司社群、興趣團）決定你看得到什麼活動——不做全站活動庫。
2. **意願 = 社交訊號**：每個活動公開「同社區誰想去」，並可發出「一起去」→ 從「知道有人去」到「約成一團」。
3. **行程表 = 容器**：個人行程合併「我的 RSVP + 朋友的公開計畫 + 社區活動」，天天回訪的理由。

## 2. 使用者與核心旅程

| 角色 | 旅程 |
|------|------|
| **參加者 Jen** | 加入 3 個社區 → 週日打開「本週行程」看到 5 個社區活動 → 按「想去」→ 看到同社區 5 人也想去、其中 2 位是朋友 → 加入「一起去的小群」→ 出席率提高 |
| **組織者 Max** | 從 Luma/Eventbrite 貼連結匯入活動（或直接建立）→ 成員在自己社群收到 → 看到意願名單（誰想去/朋友數）→ 活動前一天自動提醒 → 事後看到出席率 |
| **場地/品牌（Phase 3）** | 在特定社區的城市/主題促銷版位投放 |

**楔子假設（Phase 0 要驗證）**：一個城市 × 一個垂直（候選：台北設計/科技社群、河內/胡志明 expat 社群、爬山團）。

## 3. 資訊架構（App 四個分頁）

```
┌─────────────────────────────────────────────┐
│ ① 行程 Calendar   ② 社區 Communities        │
│    本週/月曆視圖      我加入的 + 推薦社區      │
│    社區活動+朋友計畫   社區頁: 成員/活動/動態    │
│                                             │
│ ③ 發現 Discover   ④ 我的 Profile            │
│    只來自我的社區+同城   行程設定/邀請/通知偏好    │
│    篩選: 本週末/想去    （+ 組織者後台入口）      │
└─────────────────────────────────────────────┘
```

**每個活動卡片必備三訊號**：`社區名` · `想去 N 人（頭像）` · `其中 X 位是你的朋友`。

## 4. 核心功能與優先級

### MVP（Phase 1，6–8 週）

| 功能 | 說明 | 對應研究依據 |
|------|------|--------------|
| F1 登入 | Email/手機 OTP（Supabase Auth），免密碼 | 2026 低摩擦標準 |
| F2 社區 | 建立/加入（邀請碼或連結）、成員名單、角色（organizer/member） | 舊 user.type=community 升級 |
| F3 活動 | 建立活動；**貼 Luma/Eventbrite/Google連結自動帶入**標題/時間/地點（oEmbed/結構化資料解析，失敗則手動） | 不與票務競爭，導流為主 |
| F4 意願 RSVP | `想去 / 一起去 / 已出席 / 不能去` + **限額** + 分享連結頁（免註冊可看名單） | Luma roster 驗證 + 舊 maxRSVPs |
| F5 誰想去 | 活動頁顯示同社區意願者頭像、朋友標記 | 核心差異化 |
| F6 社交行程表 | 「本週」視圖：我的 RSVP + 我朋友的公開計畫 + 社區活動；可同步匯出 .ics / Google Calendar 訂閱 | 舊 Calendar DNA |
| F7 分享 | 活動/社區連結分享到 LINE/WhatsApp，落地頁免註冊 RSVP | Partiful/SoKal 標準 |
| F8 通知 | Web Push：活動前一天、有人加入一起去 | 留存關鍵 |

### Phase 2（第 2–4 個月）

- **一起去的小群（Squad）**：從意願者一鍵成群，群內簡易留言（或深鏈回 LINE 群）——「約成一團」閉環。
- 空檔疊圖（朋友 free/busy 可見性，隱私預設關）→ Howbout 已驗證需求。
- 組織者後台：意願名單匯出、提醒發送、出席率。
- 社區動態 feed（成員發文、照片回顧）。
- **變現上線**（見 04 文件）：社區訂閱 freemium + 促銷版位。

### Phase 3（第 4–6 個月+）

- 原生 App（Expo）若 PWA 指標達標才做。
- 票務（自建 checkout 或與票務商分成）——**只在有量之後**。
- 場地/品牌合作版位、聯盟票務 8–15%。
- AI 建議（「你這週 3 個社區有 7 個活動，週六那個跟你的空檔最合」）。

### 明確不做（V1）

- 全站活動搜索引擎、爬全網活動、自建票務結帳、語音/視訊聊天室、NFT/代幣。

## 5. 系統架構

圖：[系統架構提案圖](../../prototype/flows.html)

```
使用者端
  ├─ PWA（Next.js on Vercel）— MVP 主體，可安裝、可推送
  ├─ 分享落地頁 /event/:id（免註冊 RSVP）
  └─ (Phase 3) Expo 原生 App ← 同一 API

應用層（Vercel）
  ├─ Next.js App Router（RSC + client components）
  ├─ Edge/Server Functions：
  │    ├─ import-event   解析外部活動連結
  │    ├─ notify-cron    提醒排程（Vercel Cron）
  │    └─ ics-feed       日曆訂閱端點
  └─ Web Push（VAPID）

資料層（Supabase）
  ├─ Auth：OTP + OAuth（Google/Apple）
  ├─ Postgres + Row Level Security（社區多租戶核心）
  ├─ Realtime：活動頁意願數字即時更新
  ├─ Storage：頭像、活動封面
  └─ pg_cron / Edge Functions：排程任務

外部整合
  ├─ Google Calendar API（匯出/訂閱，Phase 2）
  ├─ Luma / Eventbrite 連結解析（Phase 1，僅公開資料）
  ├─ Web Push / FCM（通知）
  └─ Stripe（Phase 2 變現；越南/台灣收款視市場）
```

**選型理由**：本專案可直接使用 Supabase + Vercel（本環境已連接）；免費層足以撐到 Phase 2；RLS 讓「社區=租戶」不用自寫權限系統；單人/AI 輔助開發最省運維。

**替代方案比較**：

| 方案 | 判定 |
|------|------|
| Expo 原生先行 | ❌ 先發佈商店慢 4–6 週，PWA 可先驗證 |
| Firebase | ⚠️ NoSQL 不利於「意願 × 社區 × 行程」關係查詢 |
| 自架 Rails/Django | ❌ 喋主運維成本，違背小團隊原則 |
| 繼續 KeystoneJS | ❌ 專案已死 |

## 6. 資料模型（Postgres 核心表）

```sql
profiles(id, display_name, avatar_url, bio, is_organizer, created_at)

communities(id, slug, name, description, city, vertical, join_policy[open|code|approval], created_by)
community_members(community_id, user_id, role[organizer|member], joined_at)
  -- PK: (community_id, user_id)

events(id, community_id, title, description, starts_at, ends_at, location, cover_url,
       capacity, source[native|imported], source_url, status[draft|published|cancelled], created_by)
  -- imported: 保留原票連結，MeetUGo 不碰金流

event_intents(event_id, user_id,
       status[interested|going|attended|declined], visibility[community|friends|private],
       updated_at)
  -- PK: (event_id, user_id)；「想去 N 人」= count(*) where status='interested'|'going'

squads(id, event_id, name, created_by, created_at)
squad_members(squad_id, user_id, joined_at)
squad_messages(id, squad_id, user_id, body, created_at)   -- Phase 2

calendar_entries(id, user_id, kind[plan|event|busy], event_id nullable,
       title, starts_at, ends_at, visibility[public|friends|private])
  -- 朋友的公開計畫即 visibility='public'/'friends' 的列；busy 來自日曆同步（只存 free/busy）

notifications(id, user_id, type, payload, read_at)
```

**權限（RLS 要點）**：

- `community_members` 決定能否讀社區內活動與意願名單。
- `event_intents`：成員可讀同社區意願；本人可寫自己列。
- `calendar_entries`：`visibility='friends'` 只有互為朋友可讀（`profiles` 旁的 `friendships` 表）。
- 分享落地頁走 service-role 的唯讀 view（只暴露：活動基本資料 + 去識別化名單 + 限額），免註冊可讀。

**與舊模型對照**：

| 舊 | 新 |
|----|----|
| Calendar.class=Event/Private… | calendar_entries.kind + visibility |
| RSVP + Calendar.attending 雙寫 | 單一 `event_intents`（單一事實來源） |
| Event.follower | 後續：community_members 已涵蓋 90% 需求，追蹤者可延後 |
| User.friends | friendships 表（互惠） |
| Discover（編輯制） | 發現 feed = 社區 × 意願 × 朋友訊號排序 |
| ticketLink | events.source_url（匯入，不自建票務） |

## 7. 成功指標（MVP 門檻）

| 指標 | 目標（90 天） |
|------|----------------|
| 楔子社區數 | ≥ 5 個活躍社區（每週 ≥1 個新活動） |
| 激活 | 新使用者 7 日內加入 ≥1 社區 且 按 ≥1 次想去 = 40% |
| 意願→出席 | 有 ≥3 人想去的活動，出席率 ≥ 50%（對標行業 RSVP→attendance 落差） |
| 回訪 | 週留存 ≥ 30%（以打開行程表為準） |
| 組織者留存 | 4 週後仍每週發活動的組織者 ≥ 60% |

未達標 → 停、訪談、換楔子（見 05 文件 Kill 條件）。
