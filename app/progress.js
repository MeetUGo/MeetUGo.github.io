(() => {
  const i18n = window.MeetUGoI18n;
  const copy = {
    en: {
      progressTitle: 'Build log — MeetUGo Alpha',
      progressDescription: 'MeetUGo product development milestones, current limitations, and next validation steps.',
      skipLink: 'Skip to main content', brandHome: 'MeetUGo home', mainNavigation: 'Main navigation',
      backToAlpha: 'Back to Alpha', projectAbout: 'About MeetUGo', languageLabel: 'Language',
      checkingDeployment: 'Checking preview…', progressKicker: 'PRODUCT DEVELOPMENT LOG',
      progressHeroTitle: 'Every step makes<br>going together easier.',
      progressIntro: 'The organizer tools marketplace and free native community-voting UI are implemented, and migration 20261223105528 is applied to the live Supabase project. Vercel deployment for commit 1e614a6 is READY / STAGED, not PROMOTED; the production alias still serves the earlier release. Automated checks pass, but browser E2E has not run. Paid checkout, payouts, and third-party runtimes are disabled; the first developer account is not configured.',
      currentStageTitle: 'Current status: marketplace + voting implemented · production promotion pending',
      currentStageCopy: 'The new branch adds a separate organizer tools workspace, developer applications/listing review, and free native people/items polls. Live migration 20261223105528 is applied; live checks confirm RLS on all six new tables, no anon SELECT, authenticated SELECT, RPC execution limited to authenticated users, and the published native voting catalog item. Node tests pass 69/69; SQL parsing and a local PGlite smoke test pass. Vercel deployment dpl_4qQgz9KTNU26jXL8RUWNEcMeWXHd is READY / STAGED, not PROMOTED, so the production alias remains on the prior release. Browser E2E is pending; paid checkout, payouts, third-party runtimes, and the first developer-account assignment remain unavailable/unconfigured.',
      nextSummary: 'NEXT · PROMOTE RELEASE & VERIFY ROLES', timelineHeading: 'Development milestones',
      timelineDateSetup: '2026-12-20 · COMPLETE', timelineSetupTitle: 'Created a dedicated product folder',
      timelineSetupCopy: 'Added app/ to keep the product build separate from the existing overview site, diagrams, and proposal documents.',
      timelineDateAlpha: '2026-12-20 · ALPHA 0.1', timelineAlphaTitle: 'Completed the community → plan → intent loop',
      timelineAlphaCopy: 'Added community browsing, community creation, plan creation, upcoming plans, and responses for unconfirmed interest or finding/joining companions. Sample content is labeled and is not presented as a real event.',
      timelineDateLocal: '2026-12-20 · ALPHA 0.1', timelineLocalTitle: 'Improved type size and responsive layouts',
      timelineLocalCopy: 'Uses browser Local Storage for interactions, with larger readable text, flexible navigation and cards, keyboard focus, and touch-sized controls across phone and desktop widths.',
      timelineDateLink: '2026-12-20 · LINK-FIRST', timelineLinkTitle: 'Added event-link import and source handoff',
      timelineLinkCopy: 'Paste an existing event or ticket link to prefill details visible in its URL and try public page metadata where the provider allows browser access. Ticketing stays on the original platform.',
      timelineLinkBadge: 'DONE',
      timelineDateDeploy: '2026-12-20 · VERCEL', timelineDeployTitle: 'Deployed Alpha 0.2 (SSO-protected)',
      checkingDeploymentRecord: 'Checking the current deployment location…',
      timelineDateAccounts: '2026-12-20 · ALPHA 0.2', timelineAccountsTitle: 'Added organizer intake, community review, and manager access',
      timelineAccountsCopy: 'Implemented email/password flows, Supabase Auth/schema/RLS, public communities/plans, organizer applications, community approval, community-specific manager routes, and private RSVPs. Review migration 20261221175351 is applied. End-to-end permission flows and email delivery still need testing; Vercel SSO restricts access.', timelineAccountsBadge: 'IMPLEMENTED · E2E PENDING',
      timelineDateTimeZone: '2026-12-20 · TIME ZONES', timelineTimeZoneTitle: 'Deployed IANA time zones for plans',
      timelineTimeZoneCopy: 'Plans store the selected IANA zone and show dates in that zone. When a signed-in user opens the create-plan form, the default is estimated from network IP via ipapi.co; that provider receives the request IP, while the app reads only the time-zone result and does not store the IP. VPN/mobile routing can affect it; lookup failure falls back to the device zone, and users can change it. DST-gap times are rejected; ambiguous times use the earlier occurrence. Migration 20261222033501 is applied. The production build includes feature commit 38fdaf0 and is READY / PROMOTED; browser E2E is pending, and legacy rows use UTC.',
      timelineTimeZoneBadge: 'DEPLOYED · E2E PENDING',
      timelineDatePlanEditing: '2026-12-20 · PRODUCTION', timelinePlanEditingTitle: 'Deployed in-place editing for existing plans',
      timelinePlanEditingCopy: 'Personal, companion, community, and local-created plans can be updated in place by their owner or manager. The editor pre-fills saved data and preserves the plan time zone. Migration 20261222063502 is applied with the existing RLS policy unchanged. The production release is READY / PROMOTED; the plan editor was introduced in commit f416775; browser E2E is pending.',
      timelinePlanEditingBadge: 'DEPLOYED · E2E PENDING',
      timelineDateTools: '2026-12-20 · IMPLEMENTED', timelineToolsTitle: 'Built the organizer tools marketplace and community voting',
      timelineToolsCopy: 'Added a separate tools workspace, developer applications and admin review, catalog listings, and the free native people/items voting tool. Live migration 20261223105528 is applied and its table grants/RLS and RPC grants were checked. Commit 1e614a6 has a Vercel production-target deployment in READY / STAGED state, not promoted; the production alias is unchanged. Node tests pass 69/69 and local SQL/PGlite checks pass; browser E2E is pending. Paid checkout, payouts, third-party runtimes, and first developer assignment are not enabled.',
      timelineToolsBadge: 'CODE + LIVE DB · PROMOTION PENDING',
      timelineDateNext: 'NEXT · RELEASE & VALIDATION', timelineNextTitle: 'Promote the release and verify organizer permissions',
      timelineNextCopy: 'Promote the READY / STAGED deployment to the production alias through Vercel, then check the live tool UI and run browser E2E with test member, organizer, and admin accounts. Confirm the founder’s MeetUGo account before granting the first developer status; do not hard-code a UUID. Keep paid checkout, payouts, and third-party execution disabled until their safety and operations are ready.',
      nextHeading: 'Next validation checklist',
      nextItem1: 'Promote the current Vercel deployment and confirm the production alias points to the intended commit.',
      nextItem2: 'Run browser E2E for developer application/review, free tool installation, poll creation/voting, result visibility, and organizer/admin boundaries.',
      nextItem3: 'Confirm the first developer account from the owner’s own signed-in MeetUGo account; do not guess or hard-code an identity.',
      nextItem4: 'Keep paid checkout, developer payouts, and third-party tool execution disabled until payment, privacy, and sandbox controls are designed and tested.',
      limitsTitle: 'Current Alpha limits — please read',
      limitsCopy: 'The marketplace/voting code is implemented and its migration is applied to live Supabase, but the Vercel deployment is only READY / STAGED and has not been promoted; the production alias still serves the previous release. Browser E2E has not been run. Paid checkout, payouts, and third-party code execution are disabled, and no first developer account is configured. Email delivery may be rate-limited; open signup has no CAPTCHA/spam challenge, the first administrator is assigned manually, and the reported Supabase password minimum is six characters while the UI requires eight. Account deletion/export, private invitations/groups, chat, and full moderation are not implemented. Use test data only. MeetUGo does not sell tickets or process payments.',
      productionAlias: 'Production alias · SSO protected', vercelPreview: 'Vercel Preview', localPreview: 'Local preview', webPreview: 'Web preview',
      productionRecord: 'This page is served from the READY / PROMOTED production alias at {host}. Vercel SSO is required; this is not a public launch.',
      vercelRecord: 'This page is served from a Vercel Preview at {host}. Access may be restricted by the project’s Vercel settings.',
      localRecord: 'This page is being served from a local development environment. Vercel access is not verified from this address.',
      webRecord: 'This page is served from {host}. Check the host’s access settings before sharing the link.',
      productionBadge: 'ALPHA 0.2 · PRODUCTION', previewBadge: 'ALPHA 0.2 · PREVIEW', localBadge: 'ALPHA 0.2 · LOCAL', webBadge: 'ALPHA 0.2 · WEB',
      productionState: 'PRODUCTION · SSO', previewState: 'PREVIEW', localState: 'LOCAL', webState: 'WEB',
    },
    zh: {
      progressTitle: '開發進度 — MeetUGo Alpha',
      progressDescription: 'MeetUGo 產品開發里程碑、目前限制與下一步驗證目標。',
      skipLink: '跳到主要內容', brandHome: 'MeetUGo 首頁', mainNavigation: '主要導覽',
      backToAlpha: '返回試用版', projectAbout: '項目介紹', languageLabel: '語言',
      checkingDeployment: '檢查預覽位置…', progressKicker: '產品開發紀錄',
      progressHeroTitle: '每一步，都讓<br>同行更容易一點。',
      progressIntro: '主辦人工具市集與免費原生社群投票介面已實作，migration 20261223105528 也已套用至 Supabase live 專案。Commit 1e614a6 的 Vercel deployment 為 READY／STAGED，尚未 PROMOTED；production alias 仍指向舊版本。自動檢查通過，但尚未執行瀏覽器 E2E。付費結帳、開發者分潤及第三方 runtime 均未開放，首個開發者帳號也尚未設定。',
      currentStageTitle: '目前狀況：市集與投票已實作 · production promotion 待完成',
      currentStageCopy: '新 branch 新增獨立主辦人工具工作區、開發者申請與 listing 審核，以及免費原生人物／項目投票工具。Live migration 20261223105528 已套用；線上檢查確認六張新表皆啟用 RLS、anon 無 SELECT、authenticated 有 SELECT，RPC 僅授權 authenticated 執行，且原生投票工具已上架。Node 測試 69/69 通過；SQL parser 與本機 PGlite smoke test 通過。Vercel deployment dpl_4qQgz9KTNU26jXL8RUWNEcMeWXHd 為 READY／STAGED，尚未 PROMOTED，因此 production alias 仍是舊版本。瀏覽器 E2E 尚未執行；付費結帳、payout、第三方 runtime 與首個開發者帳號設定仍未開放／未完成。',
      nextSummary: '下一步 · 正式升版與權限驗證', timelineHeading: '開發紀錄',
      timelineDateSetup: '2026-12-20 · 完成', timelineSetupTitle: '建立獨立的產品開發資料夾',
      timelineSetupCopy: '新增 app/，將產品試作與既有介紹網站、流程圖及提案文件分開。',
      timelineDateAlpha: '2026-12-20 · Alpha 0.1', timelineAlphaTitle: '完成社群 → 計畫 → 同行意願的基本閉環',
      timelineAlphaCopy: '加入社群清單、建立社群與計畫、瀏覽即將到來的計畫，並回應「有興趣但尚未確定」或尋找／加入同行者。示範資料會明確標示，不會冒充真實活動。',
      timelineDateLocal: '2026-12-20 · Alpha 0.1', timelineLocalTitle: '放大字體並改善自適應版面',
      timelineLocalCopy: '使用瀏覽器 Local Storage 保存操作，並放大閱讀文字、調整導覽與卡片在手機和桌面的排版、鍵盤焦點及觸控按鈕尺寸。',
      timelineDateLink: '2026-12-20 · 連結優先', timelineLinkTitle: '加入活動連結帶入與原平台導流',
      timelineLinkCopy: '貼上既有活動或票務連結，先帶入網址可辨識的資料，並嘗試讀取來源允許瀏覽器存取的公開頁面資訊；購票仍留在原平台。',
      timelineLinkBadge: '完成',
      timelineDateDeploy: '2026-12-20 · VERCEL', timelineDeployTitle: '部署 Alpha 0.2（SSO 保護）',
      checkingDeploymentRecord: '正在檢查目前的部署位置…',
      timelineDateAccounts: '2026-12-20 · ALPHA 0.2', timelineAccountsTitle: '加入主辦人申請、社群審核與管理權限',
      timelineAccountsCopy: '已實作電子郵件／密碼流程、Supabase Auth／schema／RLS、公開社群／計畫、主辦人申請、社群審核、社群專屬管理路由與私人 RSVP。審核 migration 20261221175351 已套用。端對端權限與郵件寄送仍待測試；Vercel SSO 會限制存取。', timelineAccountsBadge: '已實作 · E2E 待測',
      timelineDateTimeZone: '2026-12-20 · 行程時區', timelineTimeZoneTitle: '部署 IANA 行程時區',
      timelineTimeZoneCopy: '行程會儲存所選 IANA 時區，日期也依該時區顯示。登入者開啟建立表單時，才透過 ipapi.co 依網路 IP 推估新行程預設時區；該服務會收到請求 IP，App 只讀取時區結果、不儲存 IP。VPN／行動網路路由可能影響推估；失敗時回退至設備時區，仍可手動更改。夏令時間跳過的時刻會拒絕，重複時刻採較早的一次。Migration 20261222033501 已套用；READY／PROMOTED 的 production 版本已包含功能 commit 38fdaf0，瀏覽器 E2E 待驗證；舊資料以 UTC 顯示。',
      timelineTimeZoneBadge: '已部署 · E2E 待測',
      timelineDatePlanEditing: '2026-12-20 · 正式環境', timelinePlanEditingTitle: '部署既有行程原地編輯',
      timelinePlanEditingCopy: '個人、同行、社群及本機建立的行程，可由擁有者或管理者直接更新，不會建立副本。編輯器會預填原資料並保留行程時區。Migration 20261222063502 已套用，既有 RLS policy 不變。Production deployment 狀態為 READY／PROMOTED；行程編輯最初加入於 commit f416775；瀏覽器 E2E 待測。',
      timelinePlanEditingBadge: '已部署 · E2E 待測',
      timelineDateTools: '2026-12-20 · 已實作', timelineToolsTitle: '建立主辦人工具市集與社群投票',
      timelineToolsCopy: '新增獨立工具工作區、開發者申請與管理員審核、市集 listing，以及免費原生人物／項目投票。Live migration 20261223105528 已套用，並檢查資料表權限／RLS 與 RPC grants。Commit 1e614a6 的 Vercel production-target deployment 為 READY／STAGED、尚未 PROMOTED；production alias 未改變。Node 測試 69/69 通過，本機 SQL／PGlite 檢查通過；瀏覽器 E2E 待測。付費結帳、payout、第三方 runtime 與首個開發者帳號尚未啟用。',
      timelineToolsBadge: '程式與 live DB 已完成 · 待升版',
      timelineDateNext: '下一步 · 正式升版與驗證', timelineNextTitle: '升版並驗證主辦人權限',
      timelineNextCopy: '透過 Vercel 將 READY／STAGED deployment 升至 production alias，再檢查 live 工具介面，並以測試會員、主辦人與管理員帳號跑瀏覽器 E2E。確認使用者本人的 MeetUGo 帳號後，才設定首個開發者身份；不可猜測或硬編 UUID。付款、payout 與第三方執行仍須等安全與營運設計完成。',
      nextHeading: '下一個驗證清單',
      nextItem1: '升版目前的 Vercel deployment，確認 production alias 指向預期 commit。',
      nextItem2: '瀏覽器 E2E 測試開發者申請／審核、免費工具安裝、投票建立／投票、結果可見性及主辦人／管理員權限。',
      nextItem3: '從專案管理者本人登入的 MeetUGo 帳號確認首個開發者身份；不得猜測或硬編帳號識別。',
      nextItem4: '付款、開發者分潤及第三方程式執行的付款、隱私與 sandbox 控制完成設計和測試前，維持關閉。',
      limitsTitle: '目前 Alpha 限制（請先看）',
      limitsCopy: '市集／投票程式已完成，migration 也已套用至 Supabase live，但 Vercel deployment 只有 READY／STAGED，尚未 promotion；production alias 仍提供舊版本。瀏覽器 E2E 尚未執行。付費結帳、payout、第三方程式執行均未開放，首個開發者帳號尚未設定。郵件寄送可能受限；開放註冊沒有 CAPTCHA／防垃圾註冊挑戰，第一位管理員須手動指派；Supabase 回報的密碼最低長度為 6，介面要求 8。尚未提供帳號刪除／匯出、私人邀請／社群、聊天或完整內容管理。請只使用測試資料。MeetUGo 不售票、不處理付款。',
      productionAlias: '正式 alias · SSO 保護', vercelPreview: 'Vercel 預覽', localPreview: '本機預覽', webPreview: '網頁預覽',
      productionRecord: '此頁由 READY／PROMOTED 的 Vercel production alias 提供服務（{host}）。需要 Vercel SSO 授權；並非公開上線。',
      vercelRecord: '此頁目前由 Vercel Preview 提供服務（{host}）。專案的 Vercel 設定可能限制訪客存取。',
      localRecord: '此頁目前由本機開發環境提供服務；從這個網址無法驗證 Vercel 的訪客存取狀態。',
      webRecord: '此頁由 {host} 提供服務。分享連結前，請先確認主機的存取設定。',
      productionBadge: 'ALPHA 0.2 · PRODUCTION', previewBadge: 'ALPHA 0.2 · 預覽', localBadge: 'ALPHA 0.2 · 本機', webBadge: 'ALPHA 0.2 · 網頁',
      productionState: 'PRODUCTION · SSO', previewState: '預覽', localState: '本機', webState: '網頁',
    },
    vi: {
      progressTitle: 'Nhật ký phát triển — MeetUGo Alpha',
      progressDescription: 'Các cột mốc, giới hạn hiện tại và bước kiểm chứng tiếp theo của MeetUGo.',
      skipLink: 'Bỏ qua đến nội dung chính', brandHome: 'Trang chủ MeetUGo', mainNavigation: 'Điều hướng chính',
      backToAlpha: 'Quay lại bản Alpha', projectAbout: 'Giới thiệu MeetUGo', languageLabel: 'Ngôn ngữ',
      checkingDeployment: 'Đang kiểm tra bản xem trước…', progressKicker: 'NHẬT KÝ PHÁT TRIỂN SẢN PHẨM',
      progressHeroTitle: 'Mỗi bước giúp mọi người<br>dễ dàng đi cùng nhau hơn.',
      progressIntro: 'Chợ công cụ dành cho người tổ chức và giao diện bình chọn cộng đồng miễn phí đã được triển khai; migration 20261223105528 đã áp dụng vào dự án Supabase live. Deployment Vercel của commit 1e614a6 ở trạng thái READY / STAGED, chưa PROMOTED; production alias vẫn chạy bản cũ. Các kiểm tra tự động đã qua nhưng chưa chạy E2E trình duyệt. Thanh toán, payout và runtime bên thứ ba chưa bật; tài khoản nhà phát triển đầu tiên chưa được cấu hình.',
      currentStageTitle: 'Trạng thái hiện tại: đã làm chợ công cụ và bình chọn · chờ promote production',
      currentStageCopy: 'Branch mới bổ sung khu vực công cụ riêng, đăng ký nhà phát triển/duyệt listing và công cụ bình chọn miễn phí cho người/vật phẩm. Migration live 20261223105528 đã áp dụng; kiểm tra trực tiếp xác nhận cả sáu bảng mới bật RLS, anon không có SELECT, authenticated có SELECT, RPC chỉ cho authenticated thực thi và công cụ bình chọn gốc đã được phát hành trong catalog. 69/69 Node test đạt; SQL parser và smoke test PGlite cục bộ đạt. Deployment Vercel dpl_4qQgz9KTNU26jXL8RUWNEcMeWXHd ở READY / STAGED, chưa PROMOTED nên production alias vẫn là bản trước. Chưa chạy E2E trình duyệt; thanh toán, payout, runtime bên thứ ba và việc gán tài khoản nhà phát triển đầu tiên chưa bật/chưa hoàn tất.',
      nextSummary: 'TIẾP THEO · PROMOTE RELEASE & KIỂM TRA VAI TRÒ', timelineHeading: 'Các mốc phát triển',
      timelineDateSetup: '2026-12-20 · HOÀN THÀNH', timelineSetupTitle: 'Tạo thư mục riêng cho sản phẩm',
      timelineSetupCopy: 'Thêm app/ để tách bản thử nghiệm sản phẩm khỏi trang giới thiệu, sơ đồ và tài liệu đề xuất hiện có.',
      timelineDateAlpha: '2026-12-20 · ALPHA 0.1', timelineAlphaTitle: 'Hoàn thành luồng cộng đồng → kế hoạch → ý định tham gia',
      timelineAlphaCopy: 'Đã có danh sách và chức năng tạo cộng đồng, tạo kế hoạch, xem kế hoạch sắp tới; thành viên có thể bày tỏ quan tâm chưa xác nhận hoặc tìm/tham gia nhóm đi cùng. Nội dung mẫu được gắn nhãn rõ ràng, không phải sự kiện thật.',
      timelineDateLocal: '2026-12-20 · ALPHA 0.1', timelineLocalTitle: 'Tăng cỡ chữ và cải thiện giao diện thích ứng',
      timelineLocalCopy: 'Thao tác được lưu trong Local Storage; chữ dễ đọc hơn, bố cục điều hướng và thẻ linh hoạt trên điện thoại/máy tính, có focus bàn phím và nút đủ lớn để chạm.',
      timelineDateLink: '2026-12-20 · ƯU TIÊN LIÊN KẾT', timelineLinkTitle: 'Thêm nhập liên kết sự kiện và chuyển tiếp sang nền tảng gốc',
      timelineLinkCopy: 'Dán liên kết sự kiện hoặc vé có sẵn để điền thông tin trong URL và thử đọc metadata công khai nếu nền tảng cho phép trình duyệt truy cập. Việc bán vé vẫn ở nền tảng gốc.',
      timelineLinkBadge: 'HOÀN THÀNH',
      timelineDateDeploy: '2026-12-20 · VERCEL', timelineDeployTitle: 'Triển khai Alpha 0.2 (được bảo vệ bằng SSO)',
      checkingDeploymentRecord: 'Đang kiểm tra môi trường triển khai hiện tại…',
      timelineDateAccounts: '2026-12-20 · ALPHA 0.2', timelineAccountsTitle: 'Thêm yêu cầu người tổ chức, duyệt cộng đồng và quản lý',
      timelineAccountsCopy: 'Đã triển khai luồng email/mật khẩu, Supabase Auth/schema/RLS, cộng đồng/kế hoạch công khai, yêu cầu người tổ chức, duyệt cộng đồng, đường dẫn quản lý riêng theo cộng đồng và RSVP riêng tư. Migration duyệt 20261221175351 đã được áp dụng. Luồng phân quyền E2E và email vẫn cần kiểm thử; Vercel SSO giới hạn quyền truy cập.', timelineAccountsBadge: 'ĐÃ TRIỂN KHAI · CHỜ E2E',
      timelineDateTimeZone: '2026-12-20 · MÚI GIỜ', timelineTimeZoneTitle: 'Triển khai múi giờ IANA cho kế hoạch',
      timelineTimeZoneCopy: 'Kế hoạch lưu múi giờ IANA đã chọn và hiển thị ngày giờ theo múi giờ đó. Khi người dùng đã đăng nhập mở biểu mẫu tạo kế hoạch, múi giờ mặc định được ước tính theo IP mạng qua ipapi.co; dịch vụ nhận IP của yêu cầu, còn ứng dụng chỉ đọc kết quả múi giờ và không lưu IP. VPN/định tuyến di động có thể ảnh hưởng; nếu tra cứu thất bại sẽ dùng múi giờ thiết bị, người dùng luôn có thể đổi thủ công. Giờ không tồn tại khi chuyển DST bị từ chối; giờ lặp chọn lần xuất hiện sớm hơn. Migration 20261222033501 đã áp dụng. Bản production READY / PROMOTED đã bao gồm feature commit 38fdaf0; còn chờ kiểm thử trình duyệt E2E, dữ liệu cũ dùng UTC.',
      timelineTimeZoneBadge: 'ĐÃ TRIỂN KHAI · CHỜ E2E',
      timelineDatePlanEditing: '2026-12-20 · PRODUCTION', timelinePlanEditingTitle: 'Triển khai chỉnh sửa kế hoạch hiện có',
      timelinePlanEditingCopy: 'Kế hoạch cá nhân, tìm bạn đồng hành, cộng đồng và kế hoạch tạo trên thiết bị có thể được chủ sở hữu hoặc người quản lý cập nhật trực tiếp, không tạo bản sao. Biểu mẫu điền sẵn dữ liệu và giữ nguyên múi giờ đã lưu. Migration 20261222063502 đã áp dụng, giữ nguyên RLS hiện có. Bản production ở trạng thái READY / PROMOTED; tính năng chỉnh sửa kế hoạch được giới thiệu ở commit f416775; E2E trên trình duyệt vẫn chờ kiểm thử.',
      timelinePlanEditingBadge: 'ĐÃ TRIỂN KHAI · CHỜ E2E',
      timelineDateTools: '2026-12-20 · ĐÃ TRIỂN KHAI', timelineToolsTitle: 'Xây dựng chợ công cụ và bình chọn cộng đồng',
      timelineToolsCopy: 'Đã thêm khu vực công cụ riêng, đăng ký nhà phát triển/duyệt của quản trị viên, listing trong catalog và công cụ bình chọn người/vật phẩm miễn phí. Migration live 20261223105528 đã áp dụng; quyền bảng/RLS và RPC grants đã được kiểm tra. Deployment production-target của commit 1e614a6 đang READY / STAGED, chưa PROMOTED; alias production không đổi. Node test đạt 69/69, kiểm tra SQL/PGlite cục bộ đạt; E2E trình duyệt còn chờ. Thanh toán, payout, runtime bên thứ ba và tài khoản nhà phát triển đầu tiên chưa bật.',
      timelineToolsBadge: 'CODE + DB LIVE · CHỜ PROMOTE',
      timelineDateNext: 'TIẾP THEO · PHÁT HÀNH & KIỂM CHỨNG', timelineNextTitle: 'Promote bản phát hành và kiểm tra quyền người tổ chức',
      timelineNextCopy: 'Promote deployment READY / STAGED lên production alias qua Vercel, sau đó kiểm tra giao diện live và chạy E2E trình duyệt với tài khoản thử thành viên, người tổ chức, quản trị viên. Xác nhận tài khoản MeetUGo của chủ dự án trước khi gán nhà phát triển đầu tiên; không hard-code UUID. Chỉ mở thanh toán, payout và thực thi bên thứ ba sau khi hoàn tất thiết kế bảo mật/vận hành.',
      nextHeading: 'Danh sách kiểm chứng tiếp theo',
      nextItem1: 'Promote deployment Vercel hiện tại và xác nhận production alias trỏ đúng commit.',
      nextItem2: 'Chạy E2E trình duyệt cho đăng ký/duyệt nhà phát triển, cài công cụ miễn phí, tạo bình chọn/bỏ phiếu, quyền xem kết quả và vai trò quản lý.',
      nextItem3: 'Xác nhận tài khoản nhà phát triển đầu tiên từ tài khoản MeetUGo đã đăng nhập của chính chủ dự án; không đoán hoặc hard-code danh tính.',
      nextItem4: 'Tiếp tục tắt thanh toán, payout và thực thi mã bên thứ ba cho đến khi kiểm soát thanh toán, quyền riêng tư và sandbox được thiết kế/kiểm thử.',
      limitsTitle: 'Giới hạn Alpha hiện tại — vui lòng đọc',
      limitsCopy: 'Mã chợ công cụ/bình chọn đã hoàn tất và migration đã áp dụng vào Supabase live, nhưng deployment Vercel mới ở READY / STAGED, chưa promote; production alias vẫn chạy bản trước. E2E trình duyệt chưa chạy. Thanh toán, payout và thực thi mã bên thứ ba chưa bật, tài khoản nhà phát triển đầu tiên chưa được cấu hình. Email có thể bị giới hạn; đăng ký mở chưa có CAPTCHA/chống spam, quản trị viên đầu tiên phải được gán thủ công; Supabase báo mật khẩu tối thiểu sáu ký tự trong khi giao diện yêu cầu tám. Chưa có xóa/xuất tài khoản, lời mời/nhóm riêng, trò chuyện hoặc kiểm duyệt đầy đủ. Chỉ dùng dữ liệu thử. MeetUGo không bán vé hoặc xử lý thanh toán.',
      productionAlias: 'Production alias · SSO bảo vệ', vercelPreview: 'Bản xem trước Vercel', localPreview: 'Xem trước cục bộ', webPreview: 'Bản xem trước web',
      productionRecord: 'Trang này được cung cấp từ Vercel production alias ở trạng thái READY / PROMOTED ({host}). Cần Vercel SSO; đây không phải bản ra mắt công khai.',
      vercelRecord: 'Trang này được cung cấp từ bản xem trước Vercel tại {host}. Cài đặt Vercel của dự án có thể giới hạn quyền truy cập.',
      localRecord: 'Trang này đang chạy trong môi trường phát triển cục bộ. Không thể xác minh quyền truy cập Vercel từ địa chỉ này.',
      webRecord: 'Trang này được cung cấp từ {host}. Hãy kiểm tra cài đặt truy cập của máy chủ trước khi chia sẻ liên kết.',
      productionBadge: 'ALPHA 0.2 · PRODUCTION', previewBadge: 'ALPHA 0.2 · XEM TRƯỚC', localBadge: 'ALPHA 0.2 · CỤC BỘ', webBadge: 'ALPHA 0.2 · WEB',
      productionState: 'PRODUCTION · SSO', previewState: 'XEM TRƯỚC', localState: 'CỤC BỘ', webState: 'WEB',
    },
  };

  let language = i18n.initial();
  const $ = (selector) => document.querySelector(selector);
  const t = (key, values = {}) => {
    let message = copy[language][key] ?? copy.en[key] ?? key;
    Object.entries(values).forEach(([name, value]) => { message = message.replaceAll(`{${name}}`, String(value)); });
    return message;
  };

  function applyTranslations() {
    document.documentElement.lang = i18n.tags[language];
    document.querySelectorAll('[data-i18n]').forEach((node) => {
      const value = t(node.dataset.i18n);
      if (node.dataset.i18n === 'progressHeroTitle') node.innerHTML = value;
      else node.textContent = value;
    });
    document.querySelectorAll('[data-i18n-aria-label]').forEach((node) => {
      node.setAttribute('aria-label', t(node.dataset.i18nAriaLabel));
    });
    document.querySelectorAll('[data-i18n-content]').forEach((node) => {
      node.setAttribute('content', t(node.dataset.i18nContent));
    });
    const languageSelect = $('#languageSelect');
    languageSelect.value = language;
    languageSelect.setAttribute('aria-label', `${t('languageLabel')}: ${i18n.labels[language]}`);
    languageSelect.title = 'English · 繁體中文 · Tiếng Việt';
    document.title = t('progressTitle');
  }

  function updateDeploymentStatus() {
    const hostname = location.hostname;
    const isProduction = ['meetugo.vercel.app', 'meetugo-site.vercel.app'].includes(hostname);
    const isVercelPreview = hostname.endsWith('.vercel.app') && !isProduction;
    const isLocal = ['localhost', '127.0.0.1', '::1'].includes(hostname);
    const statusKey = isProduction ? 'productionAlias' : isVercelPreview ? 'vercelPreview' : isLocal ? 'localPreview' : 'webPreview';
    const badgeKey = isProduction ? 'productionBadge' : isVercelPreview ? 'previewBadge' : isLocal ? 'localBadge' : 'webBadge';
    const stateKey = isProduction ? 'productionState' : isVercelPreview ? 'previewState' : isLocal ? 'localState' : 'webState';
    const recordKey = isProduction ? 'productionRecord' : isVercelPreview ? 'vercelRecord' : isLocal ? 'localRecord' : 'webRecord';
    $('#deployStatus').textContent = t(statusKey);
    $('#deployBadge').textContent = t(badgeKey);
    $('#deploymentRecord').textContent = t(recordKey, { host: location.host });
    $('#deploymentBadge').textContent = t(stateKey);
    $('#deploymentBadge').classList.toggle('is-next', isLocal);
  }

  $('#languageSelect').addEventListener('change', (event) => {
    language = i18n.save(event.currentTarget.value);
    applyTranslations();
    updateDeploymentStatus();
  });

  applyTranslations();
  updateDeploymentStatus();
})();
