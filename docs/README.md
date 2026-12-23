# MeetUGo 文件索引 / Documentation index

This repository separates the **uploaded project proposal** from the **independent decision review**. Both are available in Traditional Chinese and English. / 本 repository 將使用者提供的**專案提案**與**獨立決策評估**分開，兩者都有繁體中文與英文版本。

## 0. Current product status and AI-agent handoff / 目前產品狀況與 AI agent 交接

The runnable Alpha has moved beyond the original concept-only proposal. Start with the maintained [current status, roadmap, security notes and AI-agent handoff · 繁體中文](current-status.zh-TW.md) or [English version](current-status.en.md). These documents distinguish implemented features, checks already run, end-to-end gaps, suggested next steps, and the **unimplemented, exploratory** idea of future MCP tools. The new [organizer marketplace and activity-voting plan · 繁體中文](organizer-tools-marketplace.zh-TW.md) records its MVP boundaries and review process. The root `AGENTS.md` contains concise repository-level collaboration rules. / 可執行 Alpha 已超越最初的純概念提案。請先閱讀持續維護的[目前狀況、路線圖、安全說明與 AI agent 交接紀錄 · 繁體中文](current-status.zh-TW.md)或[English version](current-status.en.md)。文件會區分已實作功能、已執行檢查、尚待端對端驗證的項目、建議下一步，以及**尚未實作、僅供探索**的未來 MCP 工具構想。[主辦人工具市集與活動投票規劃 · 繁體中文](organizer-tools-marketplace.zh-TW.md)說明 MVP 範圍與審核流程。根目錄 `AGENTS.md` 提供精簡的協作規則。

## 1. Main proposal archive / 主要提案資料

Start at [`proposal/README.md`](proposal/README.md). It organizes five translated documents from the supplied ZIP:

| # | 繁體中文 | English |
|---|---|---|
| 01 | [舊項目分析](proposal/01-legacy-analysis.zh-TW.md) | [Legacy analysis](proposal/01-legacy-analysis.en.md) |
| 02 | [2026 市場研究](proposal/02-market-research-2026.zh-TW.md) | [2026 market research](proposal/02-market-research-2026.en.md) |
| 03 | [產品架構](proposal/03-product-architecture.zh-TW.md) | [Product architecture](proposal/03-product-architecture.en.md) |
| 04 | [商業與營運](proposal/04-business-and-ops.zh-TW.md) | [Business & operations](proposal/04-business-and-ops.en.md) |
| 05 | [路線圖與估算](proposal/05-roadmap-and-estimates.zh-TW.md) | [Roadmap & estimates](proposal/05-roadmap-and-estimates.en.md) |

Visual material: [bilingual wireframe gallery](../prototype/flows.html) · [clickable UI concept](../prototype/index.html).

## 2. Independent decision review / 獨立決策評估

| Topic | 繁體中文 | English |
|---|---|---|
| Strategy and legacy review | [產品策略](strategy.zh-TW.md) | [Product strategy](strategy.en.md) |
| Operations and unit economics | [營運與經濟模式](operations-economics.zh-TW.md) | [Operations & economics](operations-economics.en.md) |
| MVP architecture and privacy | [技術產品架構](technical-architecture.zh-TW.md) | [Technical architecture](technical-architecture.en.md) |
| Evidence and limitations | [研究來源與限制](research-sources.md) | [Research sources and limits](research-sources.md) |

## Evidence handling / 證據解讀

The archive’s market numbers, company announcements, prices and monetization claims are translated with attribution and explicit caveats; translation is not verification. Product positioning, willingness to pay, roadmap dates and success metrics remain hypotheses. Refer to [`research-sources.md`](research-sources.md) before quoting claims externally. / 壓縮檔中的市場數字、公司消息、定價與變現主張皆以來源歸屬及限制方式翻譯；翻譯不等於核實。產品定位、付費意願、路線圖時程與成功指標仍是待驗證假設。對外引用前請查看[研究來源索引](research-sources.md)。

## Static page maintenance / 靜態文件維護

The `.md` files are the editable source; adjacent `.html` files are generated for the GitHub Pages site. To rebuild them locally, install `requirements-docs.txt` and run `python3 scripts/build_docs.py`. The site has no runtime backend. / `.md` 是可編輯原始文件；旁邊的 `.html` 是 GitHub Pages 使用的靜態頁面。若需重新產生，安裝 `requirements-docs.txt` 後執行 `python3 scripts/build_docs.py`。網站沒有執行時後端。
