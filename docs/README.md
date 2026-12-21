# MeetUGo 文件索引 / Documentation index

This repository separates the **uploaded project proposal** from the **independent decision review**. Both are available in Traditional Chinese and English. / 本 repository 將使用者提供的**專案提案**與**獨立決策評估**分開，兩者都有繁體中文與英文版本。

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
