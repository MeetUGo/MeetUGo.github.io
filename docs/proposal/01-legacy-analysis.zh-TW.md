> **編輯註記｜提案草稿**：本文取自使用者提供的 MeetUGo 2.0 ZIP，經整理供雙語閱讀；不是已批准的開發規格，也不代表產品已上線。市場、競品、營收、價格、法規、成本及時程等主張未在本次翻譯中逐項獨立核實，請視為來源陳述或待驗證假設。可與[研究來源索引](../research-sources.md)及[策略評估](../strategy.zh-TW.md)交叉閱讀。

# 01 — 舊項目分析（MeetUGo 2018–2020）

來源：[SweetVinegar/MeetUGo](https://github.com/SweetVinegar/MeetUGo)（最後 commit 2020-05-26，共 8 個 commit，2 個 branches）

---

## 1. 技術棧

| 層 | 技術 | 現況（2026） |
|----|------|--------------|
| Framework | KeystoneJS `4.0.0-beta.5` | ❌ KeystoneJS 已於 2020 年左右停止維護，beta 版本不可再用 |
| 資料庫 | MongoDB（Mongoose 由 Keystone 內建） | ⚠️ 可用但與 Keystone 綁死 |
| 模板 | Pug `2.0.0-beta11` | 伺服器端渲染，無 SPA、無行動 App |
| 檔案儲存 | AWS S3（keystone-storage-adapter-s3） | 仍可用 |
| 信件 | nodemailer 系列 | 仍可用 |
| 部署 | `Procfile`（Heroku 風格）+ `.env` | Heroku 免費方案已死 |
| 程式碼品質 | 有 ESLint（eslint-config-keystone） | — |

**結論：整個技術棧不可復用，只能當「規格書」讀。資料模型與產品概念才是遺產。**

## 2. 目錄結構

```
MeetUGo/
├── keystone.js        # 入口：註冊 lists、routes、nav、updates
├── models/            # 資料模型（核心資產）
├── routes/
│   ├── index.js       # 路由註冊
│   ├── middleware.js  # 驗證、本地化、導覽
│   ├── emails.js
│   └── views/         # 各頁面 controller
│       ├── auth/  calendar/  discovers/  session/  setting/
│       ├── blog.js  contact*.js  post.js  picture.js  rsvp.js
│       └── test.js  test2.js  test3.js   ← 測試頁留在正式碼裡
├── templates/         # Pug 模板
├── updates/           # Keystone seed（管理員初始化）
├── public/            # 靜態資源
└── Procfile / .env.example / package.json
```

## 3. 資料模型（產品語意讀解）

| Model | 欄位重點 | 產品語意 |
|-------|----------|----------|
| **Calendar** | `who`(User)、`title`、`time`、`location`、`class` = `Public Schedule / Event / Private Schedule / Exhibition`、`attending` | ⭐ **這是「社交行程表」的原型**：每個人一本行程簿，活動只是行程的一種類型，可公開或私密 |
| **Event** | `eventTitle`、`eventTime`、`freeEvent`、`ticketLink`、`flyer`(S3)、`cities`→EventCity、`state`(apply/archived/draft/hidden/published)、`author`、`isOrganiser`、`rsvpOnMeetUGo`、`follower`(many User)、`maxRSVPs`、`totalRSVPs` | 活動頁 + 限額 RSVP + 追蹤者；`rsvpOnMeetUGo` 表示當時就想過「有些活動只導流去外部票連結」 |
| **RSVP** | `event`、`who`、`attending`(bool) | 最小出席意願記錄（⚠️ 與 Calendar.attending 雙寫，容易不一致） |
| **User** | `friends`(many User)、`userName`、`profilePic`、`introduction`、`type` = `person / community / official`、`isAdmin/isVerified` | ⭐ 朋友圖譜 + **社區帳號類型**（community）——「社區」概念早已存在，只是沒做成產品主軸 |
| **Discover / DiscoverCategory** | title、content、state、categories | 編輯精選內容（Discover 頁） |
| **Post / PostCategory** | 部落格 | 部落格/動態 |
| **Exhibition** | 展覽 | 展覽型活動 |
| **EventCity** | 城市 | 活動的城市維度 |
| **Enquiry / Token** | 詢問表單 / 金鑰 | 聯絡與重設密碼 |

### 舊碼中的三個「做對了的種子」

1. **Calendar 是一等公民**（不是活動的附屬）：個人行程 = 公開行程 + 私人行程 + 活動 RSVP 的合體。這正是「社交行程表」的雛形。
2. **出席是社交訊號**：`follower`、`totalRSVPs`、`maxRSVPs`、`remainingRSVPs`——當時已理解「誰要去」本身就是內容。
3. **Community 是使用者類型**：`user.type=community` 說明當初就想過社區帳號，但沒有做出「社區 → 成員 → 活動 → 意願」的完整閉環。

## 4. 舊版為什麼沒成（產品面）

1. **供給側單一依賴組織者**：活動幾乎全是組織者自行上架（User 註解裡 `attendees` 關係甚至被註解掉），一般使用者沒有加入的理由 → 沒有雙邊網路效應。
2. **沒有商業模式**：無票務抽成、無訂閱、無促銷版位；`ticketLink` 只是導外連結，等於幫別人做流量。
3. **「社交」只有 friends 關係，沒有運用**：朋友圖譜存在，但行程表沒有呈現「朋友這週去哪」，也沒有「誰想跟你一起去」。
4. **發現機制是編輯制**（Discover 靠人工發文），不是社群制。

## 5. 技術債（若重寫需注意）

- `Event.schema.pre('save')` 有多個 hook 重複呼叫 `next()`（同段 code 裡 `next()` 出現兩次），MongoDB 寫入行為不可預期。
- RSVP 與 Calendar 雙向維持計數（`refreshRSVPs`），沒有交易性保證 → 新架構應以單一事實來源（Postgres 一個 table + view/trigger）取代。
- `RSVP.autokey from 'event.eventTitle'` 且 `unique`：同名活動會撞 key。
- `User.js` 有兩次 `var User = new keystone.List('User')`（demo 保護段前後各一次），後者覆蓋前者。
- 測試路由（test.js/test2/test3）直接掛在正式 routes。

## 6. 給 2.0 的繼承清單

| 繼承 | 棄用 |
|------|------|
| 「社交行程表」為核心物件（Calendar DNA） | KeystoneJS / Pug / Heroku 全棧 |
| RSVP + 限額 + 追蹤者 的出席語意 | 以編輯為中心的 Discover 發現機制 |
| Community 帳號類型 → 升級為產品主軸 | 雙寫式計數、hook 鏈 |
| friends 圖譜 → 用於「朋友也想去」訊號 | 全站活動 listing 的野心 |
| `ticketLink` 外鏈語意 → 2.0 的「匯入外部活動」 | — |
