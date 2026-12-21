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
      progressIntro: 'This log records what is working, what is still limited, and what we need to validate next. The first priority is a usable core flow; accounts, sync, and access controls come later.',
      currentStageTitle: 'Current stage: single-device Alpha',
      currentStageCopy: 'Create communities and plans, join sample communities, and mark “Going” or “Looking for company.” Data stays in this browser. This build is for flow testing—not real personal data or cross-device collaboration.',
      nextSummary: 'NEXT · ACCOUNTS & CLOUD SYNC', timelineHeading: 'Development milestones',
      timelineDateSetup: '2026-12-20 · COMPLETE', timelineSetupTitle: 'Created a dedicated product folder',
      timelineSetupCopy: 'Added app/ to keep the product build separate from the existing overview site, diagrams, and proposal documents.',
      timelineDateAlpha: '2026-12-20 · ALPHA 0.1', timelineAlphaTitle: 'Completed the community → plan → intent loop',
      timelineAlphaCopy: 'Added community browsing, community creation, plan creation, upcoming plans, and “Going / Looking for company” responses. Sample content is labeled and is not presented as a real event.',
      timelineDateLocal: '2026-12-20 · ALPHA 0.1', timelineLocalTitle: 'Added local storage and small-screen layouts',
      timelineLocalCopy: 'Uses browser Local Storage for interactions, with mobile-friendly cards, empty states, input validation, and clear data-limit notices.',
      timelineDateDeploy: '2026-12-20 · PREVIEW', timelineDeployTitle: 'Prepared the Vercel preview',
      checkingDeploymentRecord: 'Checking the current deployment location…',
      timelineDateNext: 'NEXT · PLANNED', timelineNextTitle: 'Accounts, cloud data, and community permissions',
      timelineNextCopy: 'Define sign-in, sharing boundaries, and database access rules before connecting a backend. Do not reuse member or user data from the legacy system for testing.',
      nextHeading: 'Next validation checklist',
      nextItem1: 'Ask 3–5 organizers to try creating a community and a plan.',
      nextItem2: 'Check whether participants can respond without instructions.',
      nextItem3: 'Identify the minimum information needed to share a plan.',
      nextItem4: 'Then decide on sign-in, cloud sync, and community access rules.',
      limitsTitle: 'Current limits — please read',
      limitsCopy: 'There is no sign-in, cloud database, or cross-device sync; different browsers have separate data. Do not enter real contact details, exact addresses, or sensitive identity information, and do not treat sample plans as confirmed meetups.',
      vercelPreview: 'Vercel Preview', localPreview: 'Local preview', webPreview: 'Web preview',
      vercelRecord: 'This page is served from a Vercel Preview at {host}. Access may be restricted by the project’s Vercel settings.',
      localRecord: 'This page is being served from a local development environment. Vercel access is not verified from this address.',
      webRecord: 'This page is served from {host}. Check the host’s access settings before sharing the link.',
      previewBadge: 'ALPHA 0.1 · PREVIEW', localBadge: 'ALPHA 0.1 · LOCAL', webBadge: 'ALPHA 0.1 · WEB',
      previewState: 'PREVIEW', localState: 'LOCAL', webState: 'WEB',
    },
    zh: {
      progressTitle: '開發進度 — MeetUGo Alpha',
      progressDescription: 'MeetUGo 產品開發里程碑、目前限制與下一步驗證目標。',
      skipLink: '跳到主要內容', brandHome: 'MeetUGo 首頁', mainNavigation: '主要導覽',
      backToAlpha: '返回試用版', projectAbout: '項目介紹', languageLabel: '語言',
      checkingDeployment: '檢查預覽位置…', progressKicker: '產品開發紀錄',
      progressHeroTitle: '每一步，都讓<br>同行更容易一點。',
      progressIntro: '這份紀錄說明已完成的功能、目前限制與下一個驗證目標。先把核心流程做得可試用，再逐步補上帳號、同步與安全權限。',
      currentStageTitle: '目前階段：可試用的單機 Alpha',
      currentStageCopy: '你可以建立社群與計畫、加入示範社群、標記「想去」或「找人同行」。資料會保存在目前瀏覽器，適合測試流程，不適合放真實個資或作跨裝置協作。',
      nextSummary: '下一步 · 帳號與雲端同步', timelineHeading: '開發紀錄',
      timelineDateSetup: '2026-12-20 · 完成', timelineSetupTitle: '建立獨立的產品開發資料夾',
      timelineSetupCopy: '新增 app/，將產品試作與既有介紹網站、流程圖及提案文件分開。',
      timelineDateAlpha: '2026-12-20 · Alpha 0.1', timelineAlphaTitle: '完成社群 → 計畫 → 同行意願的基本閉環',
      timelineAlphaCopy: '加入社群清單、建立社群、建立計畫、瀏覽即將到來的計畫，以及「想去／找人同行」回應。示範資料會明確標示，不會冒充真實活動。',
      timelineDateLocal: '2026-12-20 · Alpha 0.1', timelineLocalTitle: '加入本機保存與窄螢幕版面',
      timelineLocalCopy: '使用瀏覽器 Local Storage 保存操作，加入手機版卡片、空狀態、輸入驗證與資料限制提醒。',
      timelineDateDeploy: '2026-12-20 · 預覽', timelineDeployTitle: '準備 Vercel 預覽版',
      checkingDeploymentRecord: '正在檢查目前的部署位置…',
      timelineDateNext: '下一階段 · 規劃中', timelineNextTitle: '帳號、雲端資料與社群權限',
      timelineNextCopy: '連接後端前，先定義登入、分享範圍與資料庫存取規則；測試時不沿用舊系統的會員或使用者資料。',
      nextHeading: '下一個驗證清單',
      nextItem1: '邀請 3–5 位組織者試著建立社群與計畫。',
      nextItem2: '觀察參加者是否能不需說明就完成回應。',
      nextItem3: '確認分享計畫所需的最少資訊。',
      nextItem4: '再決定登入、雲端同步與社群存取權限。',
      limitsTitle: '目前限制（請先看）',
      limitsCopy: '目前沒有登入、雲端資料庫或跨裝置同步；不同瀏覽器看到的資料彼此分開。請勿輸入真實聯絡方式、精確住址或敏感身分資訊，也不要把示範計畫當成已成立的聚會。',
      vercelPreview: 'Vercel 預覽', localPreview: '本機預覽', webPreview: '網頁預覽',
      vercelRecord: '此頁目前由 Vercel Preview 提供服務（{host}）。專案的 Vercel 設定可能限制訪客存取。',
      localRecord: '此頁目前由本機開發環境提供服務；從這個網址無法驗證 Vercel 的訪客存取狀態。',
      webRecord: '此頁由 {host} 提供服務。分享連結前，請先確認主機的存取設定。',
      previewBadge: 'ALPHA 0.1 · 預覽', localBadge: 'ALPHA 0.1 · 本機', webBadge: 'ALPHA 0.1 · 網頁',
      previewState: '預覽', localState: '本機', webState: '網頁',
    },
    vi: {
      progressTitle: 'Nhật ký phát triển — MeetUGo Alpha',
      progressDescription: 'Các cột mốc, giới hạn hiện tại và bước kiểm chứng tiếp theo của MeetUGo.',
      skipLink: 'Bỏ qua đến nội dung chính', brandHome: 'Trang chủ MeetUGo', mainNavigation: 'Điều hướng chính',
      backToAlpha: 'Quay lại bản Alpha', projectAbout: 'Giới thiệu MeetUGo', languageLabel: 'Ngôn ngữ',
      checkingDeployment: 'Đang kiểm tra bản xem trước…', progressKicker: 'NHẬT KÝ PHÁT TRIỂN SẢN PHẨM',
      progressHeroTitle: 'Mỗi bước giúp mọi người<br>dễ dàng đi cùng nhau hơn.',
      progressIntro: 'Nhật ký này ghi lại những gì đã hoạt động, các giới hạn hiện tại và điều cần kiểm chứng tiếp theo. Ưu tiên trước mắt là hoàn thiện luồng cốt lõi; tài khoản, đồng bộ và kiểm soát truy cập sẽ được bổ sung sau.',
      currentStageTitle: 'Giai đoạn hiện tại: Alpha trên một thiết bị',
      currentStageCopy: 'Bạn có thể tạo cộng đồng và kế hoạch, tham gia cộng đồng mẫu, chọn “Sẽ tham gia” hoặc “Tìm người đi cùng”. Dữ liệu chỉ nằm trong trình duyệt hiện tại. Bản này dùng để thử luồng, không dành cho dữ liệu cá nhân thật hay cộng tác giữa các thiết bị.',
      nextSummary: 'TIẾP THEO · TÀI KHOẢN & ĐỒNG BỘ', timelineHeading: 'Các mốc phát triển',
      timelineDateSetup: '2026-12-20 · HOÀN THÀNH', timelineSetupTitle: 'Tạo thư mục riêng cho sản phẩm',
      timelineSetupCopy: 'Thêm app/ để tách bản thử nghiệm sản phẩm khỏi trang giới thiệu, sơ đồ và tài liệu đề xuất hiện có.',
      timelineDateAlpha: '2026-12-20 · ALPHA 0.1', timelineAlphaTitle: 'Hoàn thành luồng cộng đồng → kế hoạch → ý định tham gia',
      timelineAlphaCopy: 'Đã có danh sách và chức năng tạo cộng đồng, tạo kế hoạch, xem kế hoạch sắp tới và phản hồi “Sẽ tham gia / Tìm người đi cùng”. Nội dung mẫu được gắn nhãn rõ ràng, không phải sự kiện thật.',
      timelineDateLocal: '2026-12-20 · ALPHA 0.1', timelineLocalTitle: 'Bổ sung lưu trữ cục bộ và giao diện màn hình nhỏ',
      timelineLocalCopy: 'Các thao tác được lưu trong Local Storage của trình duyệt; có thẻ phù hợp điện thoại, trạng thái trống, kiểm tra dữ liệu nhập và thông báo giới hạn.',
      timelineDateDeploy: '2026-12-20 · BẢN XEM TRƯỚC', timelineDeployTitle: 'Chuẩn bị bản xem trước trên Vercel',
      checkingDeploymentRecord: 'Đang kiểm tra môi trường triển khai hiện tại…',
      timelineDateNext: 'TIẾP THEO · ĐANG LÊN KẾ HOẠCH', timelineNextTitle: 'Tài khoản, dữ liệu đám mây và quyền cộng đồng',
      timelineNextCopy: 'Xác định cách đăng nhập, phạm vi chia sẻ và quy tắc truy cập cơ sở dữ liệu trước khi kết nối backend. Không dùng lại dữ liệu thành viên hoặc người dùng từ hệ thống cũ để thử nghiệm.',
      nextHeading: 'Danh sách kiểm chứng tiếp theo',
      nextItem1: 'Mời 3–5 người tổ chức thử tạo cộng đồng và kế hoạch.',
      nextItem2: 'Kiểm tra xem người tham gia có thể phản hồi mà không cần hướng dẫn không.',
      nextItem3: 'Xác định thông tin tối thiểu cần thiết khi chia sẻ kế hoạch.',
      nextItem4: 'Sau đó quyết định về đăng nhập, đồng bộ đám mây và quyền truy cập cộng đồng.',
      limitsTitle: 'Giới hạn hiện tại — vui lòng đọc',
      limitsCopy: 'Chưa có đăng nhập, cơ sở dữ liệu đám mây hoặc đồng bộ giữa các thiết bị; mỗi trình duyệt có dữ liệu riêng. Không nhập thông tin liên hệ thật, địa chỉ cụ thể hay dữ liệu định danh nhạy cảm. Kế hoạch mẫu không phải buổi gặp đã được xác nhận.',
      vercelPreview: 'Bản xem trước Vercel', localPreview: 'Xem trước cục bộ', webPreview: 'Bản xem trước web',
      vercelRecord: 'Trang này được cung cấp từ bản xem trước Vercel tại {host}. Cài đặt Vercel của dự án có thể giới hạn quyền truy cập.',
      localRecord: 'Trang này đang chạy trong môi trường phát triển cục bộ. Không thể xác minh quyền truy cập Vercel từ địa chỉ này.',
      webRecord: 'Trang này được cung cấp từ {host}. Hãy kiểm tra cài đặt truy cập của máy chủ trước khi chia sẻ liên kết.',
      previewBadge: 'ALPHA 0.1 · XEM TRƯỚC', localBadge: 'ALPHA 0.1 · CỤC BỘ', webBadge: 'ALPHA 0.1 · WEB',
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
