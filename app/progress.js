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
      progressIntro: 'Alpha 0.2 account flows and role rules are integrated in this branch, and Supabase Auth/schema are configured. Browser sign-up, email delivery, and end-to-end permission checks still need validation; the current Vercel preview may lag behind this branch.',
      currentStageTitle: 'Current branch: Alpha 0.2 integrated · validation pending',
      currentStageCopy: 'This branch wires confirmed-email/password accounts, public communities/plans, member/organizer/admin roles, organizer approval, and private RSVP records. Browser and end-to-end flows are not yet verified; check the Vercel preview revision and access before testing. Use test data only; tickets remain with the provider.',
      nextSummary: 'NEXT · PILOT & ACCOUNT LIFECYCLE', timelineHeading: 'Development milestones',
      timelineDateSetup: '2026-12-20 · COMPLETE', timelineSetupTitle: 'Created a dedicated product folder',
      timelineSetupCopy: 'Added app/ to keep the product build separate from the existing overview site, diagrams, and proposal documents.',
      timelineDateAlpha: '2026-12-20 · ALPHA 0.1', timelineAlphaTitle: 'Completed the community → plan → intent loop',
      timelineAlphaCopy: 'Added community browsing, community creation, plan creation, upcoming plans, and “Going / Looking for company” responses. Sample content is labeled and is not presented as a real event.',
      timelineDateLocal: '2026-12-20 · ALPHA 0.1', timelineLocalTitle: 'Improved type size and responsive layouts',
      timelineLocalCopy: 'Uses browser Local Storage for interactions, with larger readable text, flexible navigation and cards, keyboard focus, and touch-sized controls across phone and desktop widths.',
      timelineDateLink: '2026-12-20 · LINK-FIRST', timelineLinkTitle: 'Added event-link import and source handoff',
      timelineLinkCopy: 'Paste an existing event or ticket link to prefill details visible in its URL and try public page metadata where the provider allows browser access. Ticketing stays on the original platform.',
      timelineLinkBadge: 'DONE',
      timelineDateDeploy: '2026-12-20 · PREVIEW', timelineDeployTitle: 'Prepared the Vercel preview',
      checkingDeploymentRecord: 'Checking the current deployment location…',
      timelineDateAccounts: '2026-12-20 · ALPHA 0.2', timelineAccountsTitle: 'Integrated account and role flows (validation pending)',
      timelineAccountsCopy: 'Implemented browser email/password flows and connected the configured Supabase Auth project, schema, RLS policies, public communities/plans, organizer approvals, and private RSVP model. End-to-end account/permission flows and email delivery still need testing; check the Vercel preview revision and access before testing.', timelineAccountsBadge: 'IMPLEMENTED · NOT VERIFIED',
      timelineDateNext: 'NEXT · PLANNED', timelineNextTitle: 'Validate the account and organizer pilot',
      timelineNextCopy: 'Test guest, member, organizer, and admin access with volunteers using test data. Before wider use, configure dependable email delivery and complete account deletion/export, invitations, moderation, and privacy review.',
      nextHeading: 'Next validation checklist',
      nextItem1: 'Test sign-up, email confirmation, and password reset with a small invited group.',
      nextItem2: 'Verify member, organizer, and admin permissions against the database—not only the interface.',
      nextItem3: 'Confirm organizer requests and shared plan/RSVP flows work across separate accounts and devices.',
      nextItem4: 'Before a wider pilot, set up reliable email delivery and review data export/deletion, invitations, and moderation.',
      limitsTitle: 'Current Alpha limits — please read',
      limitsCopy: 'This branch contains email sign-in, shared public communities/plans, role checks, and account-linked RSVP code, and the Supabase schema/Auth settings are configured; browser and end-to-end flows have not yet been verified. Email delivery may be rate-limited; open signup has no CAPTCHA/spam challenge configured, and the first administrator must be assigned manually. Vercel preview access may be restricted; verify its deployed revision before testing. Attendee rosters are not shown in the UI; account deletion/export, private invitations, private groups, and chat are not implemented. Use test data only. MeetUGo does not sell tickets or process payments.',
      vercelPreview: 'Vercel Preview', localPreview: 'Local preview', webPreview: 'Web preview',
      vercelRecord: 'This page is served from a Vercel Preview at {host}. Access may be restricted by the project’s Vercel settings.',
      localRecord: 'This page is being served from a local development environment. Vercel access is not verified from this address.',
      webRecord: 'This page is served from {host}. Check the host’s access settings before sharing the link.',
      previewBadge: 'ALPHA 0.2 · PREVIEW', localBadge: 'ALPHA 0.2 · LOCAL', webBadge: 'ALPHA 0.2 · WEB',
      previewState: 'PREVIEW', localState: 'LOCAL', webState: 'WEB',
    },
    zh: {
      progressTitle: '開發進度 — MeetUGo Alpha',
      progressDescription: 'MeetUGo 產品開發里程碑、目前限制與下一步驗證目標。',
      skipLink: '跳到主要內容', brandHome: 'MeetUGo 首頁', mainNavigation: '主要導覽',
      backToAlpha: '返回試用版', projectAbout: '項目介紹', languageLabel: '語言',
      checkingDeployment: '檢查預覽位置…', progressKicker: '產品開發紀錄',
      progressHeroTitle: '每一步，都讓<br>同行更容易一點。',
      progressIntro: '此分支已整合 Alpha 0.2 帳號流程與角色規則，Supabase Auth／資料庫 schema 也已設定；瀏覽器註冊、郵件寄送與端對端權限仍待驗證，Vercel 預覽版可能尚未更新。',
      currentStageTitle: '目前分支：Alpha 0.2 帳號權限已整合 · 待驗證',
      currentStageCopy: '此分支已接上需確認電子郵件的帳號流程、公開社群／計畫、會員／主辦人／管理員權限、主辦人審核與私人 RSVP。瀏覽器及端對端流程尚未驗證，測試前請確認 Vercel 預覽版的部署版本與此分支一致。請只使用測試資料；購票仍在原平台。',
      nextSummary: '下一步 · 小規模試用與帳號管理', timelineHeading: '開發紀錄',
      timelineDateSetup: '2026-12-20 · 完成', timelineSetupTitle: '建立獨立的產品開發資料夾',
      timelineSetupCopy: '新增 app/，將產品試作與既有介紹網站、流程圖及提案文件分開。',
      timelineDateAlpha: '2026-12-20 · Alpha 0.1', timelineAlphaTitle: '完成社群 → 計畫 → 同行意願的基本閉環',
      timelineAlphaCopy: '加入社群清單、建立社群、建立計畫、瀏覽即將到來的計畫，以及「想去／找人同行」回應。示範資料會明確標示，不會冒充真實活動。',
      timelineDateLocal: '2026-12-20 · Alpha 0.1', timelineLocalTitle: '放大字體並改善自適應版面',
      timelineLocalCopy: '使用瀏覽器 Local Storage 保存操作，並放大閱讀文字、調整導覽與卡片在手機和桌面的排版、鍵盤焦點及觸控按鈕尺寸。',
      timelineDateLink: '2026-12-20 · 連結優先', timelineLinkTitle: '加入活動連結帶入與原平台導流',
      timelineLinkCopy: '貼上既有活動或票務連結，先帶入網址可辨識的資料，並嘗試讀取來源允許瀏覽器存取的公開頁面資訊；購票仍留在原平台。',
      timelineLinkBadge: '完成',
      timelineDateDeploy: '2026-12-20 · 預覽', timelineDeployTitle: '準備 Vercel 預覽版',
      checkingDeploymentRecord: '正在檢查目前的部署位置…',
      timelineDateAccounts: '2026-12-20 · ALPHA 0.2', timelineAccountsTitle: '整合帳號與角色流程（待驗證）',
      timelineAccountsCopy: '已實作電子郵件／密碼流程，並接上 Supabase Auth、schema、RLS、公開社群／計畫、主辦人審核與私人 RSVP。端對端帳號／權限與郵件寄送尚待測試；正式測試前須確認 Vercel 預覽版部署版本與此分支一致。', timelineAccountsBadge: '已整合 · 尚未驗證',
      timelineDateNext: '下一階段 · 規劃中', timelineNextTitle: '驗證帳號、主辦人申請與小規模試用',
      timelineNextCopy: '邀請少量測試者驗證訪客、會員、主辦人與管理員權限。擴大使用前，設定可靠的郵件寄送，並完成帳號刪除／匯出、邀請、內容管理與隱私檢查。',
      nextHeading: '下一個驗證清單',
      nextItem1: '用少量邀請測試者檢查註冊、電子郵件確認與密碼重設。',
      nextItem2: '從資料庫政策確認會員、主辦人及管理員各自可做與不可做的操作。',
      nextItem3: '使用不同帳號與裝置，驗證主辦人申請、共享計畫與回應流程。',
      nextItem4: '擴大試用前，設定可靠郵件服務並完成資料匯出／刪除、邀請及內容管理檢查。',
      limitsTitle: '目前 Alpha 限制（請先看）',
      limitsCopy: '此分支已整合電子郵件登入、共享公開社群／計畫、角色權限與帳號 RSVP 程式碼，Supabase Auth／schema 已設定，但瀏覽器與端對端流程尚未驗證。郵件寄送可能受限；目前開放註冊未啟用 CAPTCHA／防垃圾註冊挑戰，第一位管理員須在 Supabase 手動設定。Vercel 預覽存取可能受限；測試前須確認部署版本與此分支一致。介面尚未顯示參加者名單，也尚未提供帳號刪除／匯出、私人邀請、私人社群或聊天。請只使用測試資料。MeetUGo 不售票、不處理付款。',
      vercelPreview: 'Vercel 預覽', localPreview: '本機預覽', webPreview: '網頁預覽',
      vercelRecord: '此頁目前由 Vercel Preview 提供服務（{host}）。專案的 Vercel 設定可能限制訪客存取。',
      localRecord: '此頁目前由本機開發環境提供服務；從這個網址無法驗證 Vercel 的訪客存取狀態。',
      webRecord: '此頁由 {host} 提供服務。分享連結前，請先確認主機的存取設定。',
      previewBadge: 'ALPHA 0.2 · 預覽', localBadge: 'ALPHA 0.2 · 本機', webBadge: 'ALPHA 0.2 · 網頁',
      previewState: '預覽', localState: '本機', webState: '網頁',
    },
    vi: {
      progressTitle: 'Nhật ký phát triển — MeetUGo Alpha',
      progressDescription: 'Các cột mốc, giới hạn hiện tại và bước kiểm chứng tiếp theo của MeetUGo.',
      skipLink: 'Bỏ qua đến nội dung chính', brandHome: 'Trang chủ MeetUGo', mainNavigation: 'Điều hướng chính',
      backToAlpha: 'Quay lại bản Alpha', projectAbout: 'Giới thiệu MeetUGo', languageLabel: 'Ngôn ngữ',
      checkingDeployment: 'Đang kiểm tra bản xem trước…', progressKicker: 'NHẬT KÝ PHÁT TRIỂN SẢN PHẨM',
      progressHeroTitle: 'Mỗi bước giúp mọi người<br>dễ dàng đi cùng nhau hơn.',
      progressIntro: 'Nhánh này đã tích hợp luồng tài khoản và phân quyền Alpha 0.2; Supabase Auth và schema đã được cấu hình. Đăng ký trên trình duyệt, email và quyền truy cập đầu-cuối vẫn cần kiểm chứng; bản xem trước Vercel có thể chưa cập nhật.',
      currentStageTitle: 'Nhánh hiện tại: đã tích hợp Alpha 0.2 · chờ kiểm chứng',
      currentStageCopy: 'Nhánh này đã nối luồng tài khoản email/mật khẩu cần xác nhận email, cộng đồng/kế hoạch công khai, vai trò thành viên/người tổ chức/quản trị viên, duyệt quyền tổ chức và RSVP riêng tư. Luồng trên trình duyệt và đầu-cuối chưa được kiểm chứng; cần kiểm tra bản xem trước Vercel có đúng phiên bản nhánh này và có quyền truy cập trước khi thử. Chỉ dùng dữ liệu thử nghiệm; vé vẫn ở nền tảng gốc.',
      nextSummary: 'TIẾP THEO · THỬ NGHIỆM NHÓM NHỎ', timelineHeading: 'Các mốc phát triển',
      timelineDateSetup: '2026-12-20 · HOÀN THÀNH', timelineSetupTitle: 'Tạo thư mục riêng cho sản phẩm',
      timelineSetupCopy: 'Thêm app/ để tách bản thử nghiệm sản phẩm khỏi trang giới thiệu, sơ đồ và tài liệu đề xuất hiện có.',
      timelineDateAlpha: '2026-12-20 · ALPHA 0.1', timelineAlphaTitle: 'Hoàn thành luồng cộng đồng → kế hoạch → ý định tham gia',
      timelineAlphaCopy: 'Đã có danh sách và chức năng tạo cộng đồng, tạo kế hoạch, xem kế hoạch sắp tới và phản hồi “Sẽ tham gia / Tìm người đi cùng”. Nội dung mẫu được gắn nhãn rõ ràng, không phải sự kiện thật.',
      timelineDateLocal: '2026-12-20 · ALPHA 0.1', timelineLocalTitle: 'Tăng cỡ chữ và cải thiện giao diện thích ứng',
      timelineLocalCopy: 'Thao tác được lưu trong Local Storage; chữ dễ đọc hơn, bố cục điều hướng và thẻ linh hoạt trên điện thoại/máy tính, có focus bàn phím và nút đủ lớn để chạm.',
      timelineDateLink: '2026-12-20 · ƯU TIÊN LIÊN KẾT', timelineLinkTitle: 'Thêm nhập liên kết sự kiện và chuyển tiếp sang nền tảng gốc',
      timelineLinkCopy: 'Dán liên kết sự kiện hoặc vé có sẵn để điền thông tin trong URL và thử đọc metadata công khai nếu nền tảng cho phép trình duyệt truy cập. Việc bán vé vẫn ở nền tảng gốc.',
      timelineLinkBadge: 'HOÀN THÀNH',
      timelineDateDeploy: '2026-12-20 · BẢN XEM TRƯỚC', timelineDeployTitle: 'Chuẩn bị bản xem trước trên Vercel',
      checkingDeploymentRecord: 'Đang kiểm tra môi trường triển khai hiện tại…',
      timelineDateAccounts: '2026-12-20 · ALPHA 0.2', timelineAccountsTitle: 'Tích hợp luồng tài khoản và phân quyền (chờ kiểm chứng)',
      timelineAccountsCopy: 'Đã triển khai luồng email/mật khẩu và kết nối Supabase Auth, schema, RLS, cộng đồng/kế hoạch công khai, duyệt người tổ chức và RSVP riêng tư. Luồng tài khoản/quyền truy cập đầu-cuối và email vẫn cần kiểm thử; cần kiểm tra bản xem trước Vercel có đúng phiên bản nhánh này và có quyền truy cập trước khi thử.', timelineAccountsBadge: 'ĐÃ TÍCH HỢP · CHƯA KIỂM CHỨNG',
      timelineDateNext: 'TIẾP THEO · ĐANG LÊN KẾ HOẠCH', timelineNextTitle: 'Kiểm chứng tài khoản và thử nghiệm người tổ chức',
      timelineNextCopy: 'Mời một nhóm nhỏ kiểm tra quyền khách, thành viên, người tổ chức và quản trị viên. Trước khi mở rộng, cần cấu hình email ổn định và hoàn thiện xóa/xuất tài khoản, lời mời, kiểm duyệt và đánh giá quyền riêng tư.',
      nextHeading: 'Danh sách kiểm chứng tiếp theo',
      nextItem1: 'Thử đăng ký, xác nhận email và đặt lại mật khẩu với một nhóm nhỏ.',
      nextItem2: 'Kiểm tra quyền thành viên, người tổ chức và quản trị viên tại cơ sở dữ liệu, không chỉ trên giao diện.',
      nextItem3: 'Dùng nhiều tài khoản và thiết bị để kiểm tra yêu cầu tổ chức, kế hoạch dùng chung và phản hồi.',
      nextItem4: 'Trước khi mở rộng, cấu hình email ổn định và rà soát xuất/xóa dữ liệu, lời mời và kiểm duyệt.',
      limitsTitle: 'Giới hạn Alpha hiện tại — vui lòng đọc',
      limitsCopy: 'Nhánh này có mã đăng nhập email, cộng đồng/kế hoạch công khai dùng chung, phân quyền và RSVP liên kết tài khoản; Supabase Auth/schema đã cấu hình nhưng luồng trình duyệt và đầu-cuối chưa được kiểm chứng. Email có thể bị giới hạn; đăng ký mở hiện chưa bật CAPTCHA/chống spam và quản trị viên đầu tiên cần được gán thủ công. Quyền truy cập bản xem trước Vercel có thể bị giới hạn; hãy kiểm tra phiên bản triển khai trước khi thử. Giao diện chưa hiển thị danh sách người tham dự; chưa có xóa/xuất tài khoản, lời mời riêng, nhóm riêng hoặc trò chuyện. Chỉ dùng dữ liệu thử nghiệm. MeetUGo không bán vé hay xử lý thanh toán.',
      vercelPreview: 'Bản xem trước Vercel', localPreview: 'Xem trước cục bộ', webPreview: 'Bản xem trước web',
      vercelRecord: 'Trang này được cung cấp từ bản xem trước Vercel tại {host}. Cài đặt Vercel của dự án có thể giới hạn quyền truy cập.',
      localRecord: 'Trang này đang chạy trong môi trường phát triển cục bộ. Không thể xác minh quyền truy cập Vercel từ địa chỉ này.',
      webRecord: 'Trang này được cung cấp từ {host}. Hãy kiểm tra cài đặt truy cập của máy chủ trước khi chia sẻ liên kết.',
      previewBadge: 'ALPHA 0.2 · XEM TRƯỚC', localBadge: 'ALPHA 0.2 · CỤC BỘ', webBadge: 'ALPHA 0.2 · WEB',
      previewState: 'XEM TRƯỚC', localState: 'CỤC BỘ', webState: 'WEB',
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
    const isVercel = hostname.endsWith('.vercel.app');
    const isLocal = ['localhost', '127.0.0.1', '::1'].includes(hostname);
    const statusKey = isVercel ? 'vercelPreview' : isLocal ? 'localPreview' : 'webPreview';
    const badgeKey = isVercel ? 'previewBadge' : isLocal ? 'localBadge' : 'webBadge';
    const stateKey = isVercel ? 'previewState' : isLocal ? 'localState' : 'webState';
    const recordKey = isVercel ? 'vercelRecord' : isLocal ? 'localRecord' : 'webRecord';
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
