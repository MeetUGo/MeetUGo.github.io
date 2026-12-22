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
      progressIntro: 'Alpha 0.2 is deployed to the Vercel production alias with plan time-zone support introduced in commit 38fdaf0 (READY / PROMOTED). The .vercel.app site is protected by SSO—not a public launch. Organizer applications, community review, and role-gated management are implemented. The active branch adds in-place editing for existing plans, but it is not deployed yet. Browser tests across roles and email delivery still need validation; use test data only.',
      currentStageTitle: 'Current status: plan time zones deployed · plan editing in active branch · E2E pending',
      currentStageCopy: 'The deployed build includes email/password accounts, public communities/plans, member/organizer/admin roles, organizer applications, community approval, a separate manager workspace, private RSVP records, and IANA plan time zones. The active branch also edits existing plans in place. Migration 20261222063502 is applied; it grants only authenticated community_id updates while the existing RLS policy remains in force. The application feature is not deployed yet. Migration 20261222033501 is also applied. Legacy rows display in UTC because their original zone cannot be inferred. Browser E2E across roles and time zones is not yet verified. Use test data only; tickets remain with the provider.',
      nextSummary: 'NEXT · ROLE E2E & ACCOUNT SAFETY', timelineHeading: 'Development milestones',
      timelineDateSetup: '2026-12-20 · COMPLETE', timelineSetupTitle: 'Created a dedicated product folder',
      timelineSetupCopy: 'Added app/ to keep the product build separate from the existing overview site, diagrams, and proposal documents.',
      timelineDateAlpha: '2026-12-20 · ALPHA 0.1', timelineAlphaTitle: 'Completed the community → plan → intent loop',
      timelineAlphaCopy: 'Added community browsing, community creation, plan creation, upcoming plans, and “Going / Looking for company” responses. Sample content is labeled and is not presented as a real event.',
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
      timelineDatePlanEditing: '2026-12-20 · ACTIVE BRANCH', timelinePlanEditingTitle: 'Added editing for existing plans',
      timelinePlanEditingCopy: 'Personal, companion, community, and local-created plans can now be updated in place by their owner or manager. The editor pre-fills saved links, community settings, dates, and time zone. Migration 20261222063502 is applied with the existing RLS policy unchanged; the feature is not deployed and browser E2E is pending.',
      timelinePlanEditingBadge: 'BRANCH IMPLEMENTED · DEPLOYMENT PENDING',
      timelineDateNext: 'NEXT · PLANNED', timelineNextTitle: 'Test role boundaries before a small pilot',
      timelineNextCopy: 'Use separate test accounts to check guest/member/organizer/admin permissions, owner versus non-owner manager links, pending/declined communities, and RSVP writes. Validate email and account lifecycle before considering a small pilot; deletion/export and moderation still need product and privacy design.',
      nextHeading: 'Next validation checklist',
      nextItem1: 'Test sign-up, confirmation email, password reset, and sign-out with separate test accounts.',
      nextItem2: 'Verify RLS and role boundaries, especially owner/non-owner manager URLs and guessed community IDs.',
      nextItem3: 'Test organizer requests, community submission/review, pending states, activity writes, RSVPs, and time-zone/DST handling across accounts and devices.',
      nextItem4: 'Before any wider pilot, fix the server-side password minimum, configure SMTP, add signup-abuse controls, and review account deletion/export.',
      limitsTitle: 'Current Alpha limits — please read',
      limitsCopy: 'Community review and role-gated management are implemented, but full browser E2E across guests, members, organizers, and admins has not been verified. Email delivery may be rate-limited; open signup has no CAPTCHA/spam challenge, the first administrator is assigned manually, and the reported Supabase password minimum is six characters while the UI requires eight. The production alias is READY / PROMOTED but protected by Vercel SSO. Account deletion/export, private invitations/groups, chat, and full moderation are not implemented. Use test data only. MeetUGo does not sell tickets or process payments.',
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
      progressIntro: 'Alpha 0.2 已部署至 Vercel production alias，包含 commit 38fdaf0 引入的行程時區功能，狀態為 READY／PROMOTED；但 .vercel.app 網站仍受 SSO 保護，並非公開上線。主辦人申請、社群審核及依角色授權的管理流程已實作。目前分支新增了編輯既有行程的功能，但尚未部署。不同角色的瀏覽器測試與郵件寄送仍待驗證，請只用測試資料。',
      currentStageTitle: '目前狀況：行程時區已部署 · 行程編輯在作用中分支 · E2E 待測',
      currentStageCopy: '已部署版本包含電子郵件／密碼帳號、公開社群／計畫、會員／主辦人／管理員角色、主辦人申請、社群審核、獨立管理工作區、私人 RSVP 與 IANA 行程時區。目前分支可原地編輯既有行程。Migration 20261222063502 已套用，只授予 authenticated 更新社群欄位，既有 RLS policy 不變；應用程式功能尚未部署。Migration 20261222033501 也已套用。舊資料無法推知原時區，因此以 UTC 顯示。不同角色與時區的瀏覽器端對端流程尚未驗證。請只使用測試資料；購票仍在原平台。',
      nextSummary: '下一步 · 角色端對端與帳號安全', timelineHeading: '開發紀錄',
      timelineDateSetup: '2026-12-20 · 完成', timelineSetupTitle: '建立獨立的產品開發資料夾',
      timelineSetupCopy: '新增 app/，將產品試作與既有介紹網站、流程圖及提案文件分開。',
      timelineDateAlpha: '2026-12-20 · Alpha 0.1', timelineAlphaTitle: '完成社群 → 計畫 → 同行意願的基本閉環',
      timelineAlphaCopy: '加入社群清單、建立社群、建立計畫、瀏覽即將到來的計畫，以及「想去／找人同行」回應。示範資料會明確標示，不會冒充真實活動。',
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
      timelineDatePlanEditing: '2026-12-20 · 作用中分支', timelinePlanEditingTitle: '加入既有行程編輯功能',
      timelinePlanEditingCopy: '個人、同行、社群及本機建立的行程，現在可由擁有者或管理者直接更新，不會建立副本。編輯器會預填已儲存的連結、社群設定、日期與時區。Migration 20261222063502 已套用，既有 RLS policy 不變；應用程式功能尚未部署，瀏覽器 E2E 待測。',
      timelinePlanEditingBadge: '分支已實作 · 尚未部署',
      timelineDateNext: '下一步 · 規劃中', timelineNextTitle: '小規模試用前先測角色權限邊界',
      timelineNextCopy: '使用不同測試帳號檢查訪客／會員／主辦人／管理員權限、擁有者與非擁有者管理網址、待審／未通過社群及 RSVP 寫入。考慮小規模試用前，先驗證郵件與帳號生命週期；帳號刪除／匯出及內容管理仍須完成產品與隱私設計。',
      nextHeading: '下一個驗證清單',
      nextItem1: '以不同測試帳號驗證註冊、確認信、密碼重設與登出。',
      nextItem2: '驗證 RLS 與角色邊界，尤其是擁有者／非擁有者管理網址及猜測社群 ID。',
      nextItem3: '跨帳號／設備測試主辦人申請、社群送審／審核、待審狀態、活動寫入、RSVP 與時區／夏令時間處理。',
      nextItem4: '擴大試用前，修正伺服器端密碼最低長度、設定 SMTP、加入註冊防濫用並檢視帳號刪除／匯出。',
      limitsTitle: '目前 Alpha 限制（請先看）',
      limitsCopy: '社群審核與依角色授權的管理已實作，但訪客、會員、主辦人、管理員的完整瀏覽器端對端流程尚未驗證。郵件寄送可能受限；開放註冊沒有 CAPTCHA／防垃圾註冊挑戰，第一位管理員須手動指派；Supabase 回報的密碼最低長度為 6，介面要求 8。Vercel production alias 已 READY／PROMOTED，但受 SSO 保護。尚未提供帳號刪除／匯出、私人邀請／社群、聊天或完整內容管理。請只使用測試資料。MeetUGo 不售票、不處理付款。',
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
      progressIntro: 'Alpha 0.2 đã được triển khai lên Vercel production alias với tính năng múi giờ kế hoạch được giới thiệu trong commit 38fdaf0 (READY / PROMOTED). Tên miền .vercel.app được bảo vệ bằng SSO—đây không phải bản ra mắt công khai. Đã có yêu cầu người tổ chức, duyệt cộng đồng và khu vực quản lý theo vai trò. Nhánh hiện tại bổ sung chỉnh sửa kế hoạch đã tạo nhưng chưa được triển khai. Kiểm thử trình duyệt giữa các vai trò và email vẫn cần xác minh; chỉ dùng dữ liệu thử.',
      currentStageTitle: 'Trạng thái hiện tại: múi giờ đã triển khai · chỉnh sửa kế hoạch trên nhánh hiện tại · chờ E2E',
      currentStageCopy: 'Bản triển khai có tài khoản email/mật khẩu, cộng đồng/kế hoạch công khai, vai trò thành viên/người tổ chức/quản trị viên, yêu cầu người tổ chức, duyệt cộng đồng, khu vực quản lý riêng, RSVP riêng tư và múi giờ kế hoạch IANA. Nhánh hiện tại cho phép chỉnh sửa kế hoạch hiện có, nhưng tính năng chưa được triển khai và Migration 20261222063502 đã áp dụng, chỉ cấp quyền cập nhật trường cộng đồng cho authenticated và giữ nguyên RLS hiện có; ứng dụng chưa được triển khai. Migration 20261222033501 cũng đã áp dụng. Các hàng cũ hiển thị theo UTC vì không thể xác định múi giờ nguồn. Kiểm thử trình duyệt E2E giữa vai trò và múi giờ vẫn đang chờ. Chỉ dùng dữ liệu thử; vé vẫn ở nền tảng gốc.',
      nextSummary: 'TIẾP THEO · E2E VAI TRÒ & AN TOÀN TÀI KHOẢN', timelineHeading: 'Các mốc phát triển',
      timelineDateSetup: '2026-12-20 · HOÀN THÀNH', timelineSetupTitle: 'Tạo thư mục riêng cho sản phẩm',
      timelineSetupCopy: 'Thêm app/ để tách bản thử nghiệm sản phẩm khỏi trang giới thiệu, sơ đồ và tài liệu đề xuất hiện có.',
      timelineDateAlpha: '2026-12-20 · ALPHA 0.1', timelineAlphaTitle: 'Hoàn thành luồng cộng đồng → kế hoạch → ý định tham gia',
      timelineAlphaCopy: 'Đã có danh sách và chức năng tạo cộng đồng, tạo kế hoạch, xem kế hoạch sắp tới và phản hồi “Sẽ tham gia / Tìm người đi cùng”. Nội dung mẫu được gắn nhãn rõ ràng, không phải sự kiện thật.',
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
      timelineDatePlanEditing: '2026-12-20 · NHÁNH ĐANG HOẠT ĐỘNG', timelinePlanEditingTitle: 'Thêm chỉnh sửa kế hoạch đã tạo',
      timelinePlanEditingCopy: 'Kế hoạch cá nhân, hoạt động tìm bạn đồng hành, hoạt động cộng đồng và kế hoạch tạo trên thiết bị có thể được chủ sở hữu hoặc người quản lý cập nhật trực tiếp, không tạo bản sao. Biểu mẫu điền sẵn liên kết, cộng đồng, ngày giờ và múi giờ đã lưu. Migration 20261222063502 đã áp dụng, giữ nguyên RLS hiện có; ứng dụng chưa triển khai và E2E trên trình duyệt vẫn chờ kiểm thử.',
      timelinePlanEditingBadge: 'ĐÃ CÓ TRÊN NHÁNH · CHƯA TRIỂN KHAI',
      timelineDateNext: 'TIẾP THEO · ĐANG LÊN KẾ HOẠCH', timelineNextTitle: 'Kiểm tra ranh giới quyền trước khi thử nhóm nhỏ',
      timelineNextCopy: 'Dùng các tài khoản thử riêng để kiểm tra quyền khách/thành viên/người tổ chức/quản trị viên, đường dẫn quản lý của chủ sở hữu và người không sở hữu, cộng đồng chờ/từ chối duyệt và thao tác RSVP. Xác minh email và vòng đời tài khoản trước khi cân nhắc thử nhỏ; cần thiết kế thêm việc xóa/xuất tài khoản và kiểm duyệt.',
      nextHeading: 'Danh sách kiểm chứng tiếp theo',
      nextItem1: 'Kiểm tra đăng ký, email xác nhận, đặt lại mật khẩu và đăng xuất bằng tài khoản thử riêng.',
      nextItem2: 'Xác minh RLS và ranh giới vai trò, nhất là URL quản lý của chủ sở hữu/người không sở hữu và ID cộng đồng đoán được.',
      nextItem3: 'Kiểm tra yêu cầu người tổ chức, gửi/duyệt cộng đồng, trạng thái chờ, tạo hoạt động, RSVP và xử lý múi giờ/đổi giờ trên nhiều tài khoản, thiết bị.',
      nextItem4: 'Trước khi mở rộng thử nghiệm, nâng mức mật khẩu phía máy chủ, cấu hình SMTP, chống đăng ký lạm dụng và rà soát xóa/xuất tài khoản.',
      limitsTitle: 'Giới hạn Alpha hiện tại — vui lòng đọc',
      limitsCopy: 'Đã triển khai duyệt cộng đồng và quản lý theo vai trò, nhưng chưa kiểm chứng đầy đủ luồng trình duyệt E2E cho khách, thành viên, người tổ chức và quản trị viên. Email có thể bị giới hạn; đăng ký mở chưa có CAPTCHA/chống spam, quản trị viên đầu tiên phải được gán thủ công; Supabase báo mật khẩu tối thiểu sáu ký tự trong khi giao diện yêu cầu tám. Vercel production alias ở trạng thái READY / PROMOTED nhưng được bảo vệ bằng SSO. Chưa có xóa/xuất tài khoản, lời mời/nhóm riêng, trò chuyện hoặc kiểm duyệt đầy đủ. Chỉ dùng dữ liệu thử nghiệm. MeetUGo không bán vé hay xử lý thanh toán.',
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
