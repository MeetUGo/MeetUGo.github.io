# MeetUGo — 產品方向研究與互動原型

**研究快照：2026-12-20｜文件：繁體中文 + English**

**這是決策材料，不是舊產品重寫，也不是已驗證的商業計畫。**

> **建議方向：不要再做一個活動列表。** 讓人把「我想去」變成「我們一起去」——用社群行程表、同行意願與成員發起的小型計畫，串起既有活動網站和線下社群。
>
> **Recommendation: don’t build another event catalogue.** Turn “I want to go” into “we’re going together” by connecting existing event links to community plans, opt-in attendance intent, and recurring shared calendars.

## 開始閱讀 / Start here

- **[產品研究與策略｜繁中](docs/strategy.zh-TW.md)** · **[Strategy｜English](docs/strategy.en.md)** — 舊產品盤點、2026 市場、競品、建議定位與驗證門檻。
- **[營運與經濟模式｜繁中](docs/operations-economics.zh-TW.md)** · **[Operations & economics｜English](docs/operations-economics.en.md)** — 社群冷啟動、營運流程、安全、指標、收入模型與單位經濟公式。
- **[技術產品架構｜繁中](docs/technical-architecture.zh-TW.md)** · **[Technical architecture｜English](docs/technical-architecture.en.md)** — MVP 範圍、資料模型、技術選項、隱私與交付階段。
- **[研究來源與限制｜Sources](docs/research-sources.md)** — 每項資料的出處、日期、樣本與可用範圍。
- **[互動式原型 / Clickable prototype](prototype/index.html)** — 可切換「本週／社群／行事曆」，試按加入同行與發起計畫；所有資料都是示意，狀態只存在瀏覽器。
- **[雙語決策首頁 / Bilingual brief](index.html)** — GitHub Pages 可直接使用的靜態入口頁。

## 初步建議 / Initial recommendation

1. **先選一個你能親自啟動的城市 × 社群 × 重複活動。** 不要一開始做全城、全品類或全球活動搜尋。
2. **把活動網站當來源，不當對手。** 先允許貼上活動連結；票務仍回到原平台，不爬取或重做票務。
3. **以「同行計畫」為核心單位。** 一個人可以發起散步、看展、跑步等小計畫；其他人表達「有興趣／想找人同行／確定參加」。
4. **先跑 4–6 週人工營運試驗，再決定是否寫 App。** 參加者先免費；同時測試社群主理人、場地或合作方是否願意付費。
5. **把公開行程、位置、出席名單預設為私密或明確同意後才可見。** 不匯入整本私人行事曆，不靠地址簿抓好友，不賣個人社交資料。

## 一句話結論 / In one sentence

舊 MeetUGo 已有「社交行程表」與「跟朋友一起去」的產品種子；重做通用活動目錄會和成熟產品正面競爭。較值得驗證的是：**一個人看到活動後，能否在信任的社群裡找到同行者，並把一次性的參加變成可重複的共同計畫。**

The archive already contains the seeds of a social calendar and going with friends. Rebuilding a generic event directory would compete head-on with mature platforms. The more testable opportunity is whether a person can find companions inside a trusted community—and turn a one-off outing into a repeatable shared plan.

## 原始專案 / Original project

[SweetVinegar/MeetUGo](https://github.com/SweetVinegar/MeetUGo) 是 2018–2020 左右的 KeystoneJS / Node.js / MongoDB 網站專案。這個 repository 保留研究與原型；**沒有匯入舊使用者資料，也沒有直接升級舊程式碼**。舊版盤點以原始 README、程式碼與 13 頁 `public/MeetUGo.pdf` 為準；簡報中的流量、比例與商業模式是歷史自述／提案，並未獨立驗證。

## 狀態 / Status

- 產品定位、商業模式和試驗門檻均為**待驗證假設**。
- 市場研究主要參考美英產品／調查，不能直接推論上海、台灣、越南或其他城市的需求與付費意願；請先做在地訪談與供給盤點。
- 原型不連接資料庫、登入、支付或外部活動 API；所有姓名、社群和活動均為虛構示例。
- 研究資料截至 2026-12-20。來源與限制請見 [研究來源](docs/research-sources.md)。
