(() => {
  const supported = ['en', 'zh', 'vi'];
  const languageTags = { en: 'en', zh: 'zh-Hant', vi: 'vi' };
  const languageNames = { en: 'English', zh: '繁體中文', vi: 'Tiếng Việt' };
  const vietnameseByEnglish = {
    'Skip to content': 'Bỏ qua đến nội dung chính',
    'RESEARCH / 2026': 'NGHIÊN CỨU / 2026',
    'Overview': 'Tổng quan', 'Product': 'Sản phẩm', 'Economics': 'Mô hình kinh tế', 'Roadmap': 'Lộ trình',
    'Sketches': 'Bản phác thảo', 'Alpha': 'Alpha', 'Build log': 'Nhật ký phát triển', 'Try Alpha ↗': 'Dùng thử Alpha ↗',
    'MEETUGO 2.0 · BILINGUAL PROJECT PROPOSAL · 20 DEC 2026': 'MEETUGO 2.0 · ĐỀ XUẤT SẢN PHẨM · 20 THÁNG 12, 2026',
    'Not another event list.': 'Không chỉ là một danh sách sự kiện.',
    'Make going together easy.': 'Giúp mọi người dễ dàng đi cùng nhau.',
    'MeetUGo can be the social-planning layer above the event sites people already use: community plans, opt-in intent, and a calendar that helps people show up together.': 'MeetUGo có thể bổ sung lớp lập kế hoạch xã hội cho các trang sự kiện hiện có: kế hoạch cộng đồng, lựa chọn tham gia tự nguyện và lịch giúp mọi người gặp nhau ngoài đời.',
    'Try MeetUGo Alpha 0.1': 'Dùng thử MeetUGo Alpha 0.1',
    'Follow the development log': 'Theo dõi nhật ký phát triển',
    'Open the bilingual proposal dossier': 'Mở bộ tài liệu đề xuất song ngữ',
    'Alpha 0.1 is available as a Vercel team preview. It stores data only in this browser—no accounts or cloud sync yet. The proposal’s market and business claims remain unverified.': 'Alpha 0.1 hiện có dưới dạng bản xem trước của nhóm Vercel. Dữ liệu chỉ được lưu trong trình duyệt này—chưa có tài khoản hoặc đồng bộ đám mây. Các nhận định về thị trường và kinh doanh trong đề xuất chưa được kiểm chứng.',
    'THE SOCIAL PLAN LAYER': 'LỚP KẾ HOẠCH CỘNG ĐỒNG', 'EXISTING EVENT LINK': 'LIÊN KẾT SỰ KIỆN HIỆN CÓ',
    'COMMUNITY PLAN': 'KẾ HOẠCH CỘNG ĐỒNG', 'Circle only': 'Chỉ trong nhóm',
    'Who wants to go together?': 'Ai muốn cùng tham gia?', 'people going': 'người sẽ tham gia',
    '2 more spots': 'Còn 2 chỗ', 'I’m in': 'Tôi tham gia', 'SAVE → INVITE → SHOW UP → REPEAT': 'LƯU → MỜI BẠN → CÙNG ĐI → HẸN LẦN SAU',
    'The job is not just finding an event.': 'Nhu cầu không chỉ là tìm một sự kiện.',
    '“I found something I want to do. Who from a community I trust wants to come too?”': '“Tôi tìm được một hoạt động mình thích. Ai trong cộng đồng đáng tin cậy muốn cùng đi?”',
    'The social-calendar idea was already there.': 'Ý tưởng về lịch kết nối cộng đồng đã có từ trước.',
    'The category is busy. The wedge must be precise.': 'Thị trường đã đông đúc. Cần chọn hướng tiếp cận thật rõ ràng.',
    'A social plan layer, not another marketplace.': 'Lớp kế hoạch cộng đồng, không phải một sàn sự kiện khác.',
    'Test who pays before building payment rails.': 'Kiểm chứng ai sẵn sàng trả tiền trước khi xây dựng hệ thống thanh toán.',
    'Validate first. Build only if the signal is real.': 'Kiểm chứng trước. Chỉ phát triển khi có tín hiệu thực tế.',
    'Read the research. Try the prototype. Decide what to test.': 'Đọc nghiên cứu, thử nguyên mẫu và quyết định điều cần kiểm chứng.',
    'A completed shared plan—not an event impression.': 'Giá trị là một kế hoạch chung được thực hiện, không chỉ là lượt xem sự kiện.',
    'Explore the prototype': 'Khám phá nguyên mẫu', 'Bring a link': 'Chia sẻ liên kết',
    'Make a community plan': 'Tạo kế hoạch cộng đồng', 'Show opt-in intent': 'Thể hiện mong muốn tham gia',
    'Attend, then repeat': 'Cùng tham gia rồi hẹn lần sau',
    'A DIFFERENT UNIT OF VALUE': 'MỘT ĐƠN VỊ GIÁ TRỊ KHÁC BIỆT',
    'Community tools subscription': 'Gói công cụ cho cộng đồng',
    'Venue / brand partner': 'Đối tác địa điểm / thương hiệu',
    'Ticket / booking fee': 'Phí vé / đặt chỗ', 'Curated paid pilot': 'Chương trình thử nghiệm có phí',
    'THE DECISION PACK': 'BỘ TÀI LIỆU RA QUYẾT ĐỊNH',
    'Social plans, not event inventory.': 'Kế hoạch kết nối cộng đồng, không phải danh mục sự kiện.',
    'Find me on Telegram': 'Liên hệ với tôi trên Telegram',
    'Concept only · No backend or user data': 'Chỉ là ý tưởng · Chưa có backend hay dữ liệu người dùng',
    'Skip to diagrams': 'Bỏ qua sơ đồ', 'PRODUCT PROPOSAL': 'ĐỀ XUẤT SẢN PHẨM',
    'Project overview': 'Tổng quan dự án', 'Clickable UI demo': 'Bản demo giao diện tương tác',
    'TRANSLATED FROM THE PROJECT ARCHIVE · CONCEPT ONLY': 'CHUYỂN NGỮ TỪ TÀI LIỆU DỰ ÁN · CHỈ LÀ Ý TƯỞNG',
    'Four screens. One social calendar.': 'Bốn màn hình. Một lịch kết nối cộng đồng.',
    'These sketches propose how a community might lead people from discovery to a shared plan. They are static illustrations, not a working product or evidence that the flows have been validated.': 'Các bản phác thảo này minh họa cách cộng đồng có thể giúp mọi người chuyển từ khám phá đến cùng lập kế hoạch. Đây chỉ là hình minh họa tĩnh, không phải sản phẩm hoạt động hay bằng chứng rằng luồng đã được kiểm chứng.',
    'Sample names, event titles, counts, dates and venues come from the supplied concept archive; they are not live events, confirmed bookings or real attendee data. The architecture drawing shows a proposed option, not a deployed stack.': 'Tên, sự kiện, số lượng, ngày tháng và địa điểm mẫu lấy từ tài liệu ý tưởng được cung cấp; chúng không phải sự kiện đang diễn ra, đặt chỗ đã xác nhận hay dữ liệu người tham dự thật. Sơ đồ kiến trúc chỉ là phương án đề xuất, chưa được triển khai.',
    'THE MEMBER EXPERIENCE': 'TRẢI NGHIỆM THÀNH VIÊN',
    'Find a circle, see a plan, decide together.': 'Tìm cộng đồng, xem kế hoạch và cùng quyết định.',
    'Use the language switch above to change labels and diagrams; some diagrams are available only in English and Traditional Chinese.': 'Dùng nút chuyển ngôn ngữ phía trên để đổi nội dung và sơ đồ; một số sơ đồ chỉ có bản tiếng Anh và tiếng Hoa phồn thể.',
    'Weekly calendar': 'Lịch trong tuần',
    'Community events, friends’ plans and attendance signals in one view.': 'Xem sự kiện cộng đồng, kế hoạch của bạn bè và ý định tham gia trong cùng một màn hình.',
    'Communities': 'Cộng đồng',
    'Join an interest-based circle, then browse what members are planning.': 'Tham gia cộng đồng theo sở thích rồi khám phá kế hoạch của các thành viên.',
    'Event + small group': 'Sự kiện và nhóm nhỏ',
    'Express intent, check who else is interested and optionally form a small squad.': 'Thể hiện mong muốn tham gia, xem ai quan tâm và tùy chọn lập một nhóm nhỏ.',
    'Community-only discovery': 'Khám phá trong cộng đồng',
    'A proposed feed scoped to joined circles and local plans—not a universal event inventory.': 'Bảng tin đề xuất chỉ hiển thị cộng đồng đã tham gia và kế hoạch địa phương, không phải danh mục sự kiện tổng hợp.',
    'PROPOSED SYSTEM, NOT BUILT': 'HỆ THỐNG ĐỀ XUẤT, CHƯA XÂY DỰNG',
    'A possible PWA + managed-data stack.': 'Một phương án PWA kết hợp dịch vụ quản lý dữ liệu.',
    'Hosting, vendors, access control and cost need review before implementation.': 'Cần xem xét dịch vụ lưu trữ, nhà cung cấp, quyền truy cập và chi phí trước khi triển khai.',
    'Diagram translated from the supplied archive. It depicts an option for discussion; no Supabase, Vercel, payments or event integrations are deployed by this static site.': 'Sơ đồ được chuyển ngữ từ tài liệu được cung cấp và chỉ là phương án thảo luận; trang tĩnh này chưa triển khai Supabase, Vercel, thanh toán hay tích hợp sự kiện.',
    'READ THE PROPOSAL': 'ĐỌC ĐỀ XUẤT',
    'From the legacy code to a testable product hypothesis.': 'Từ mã nguồn cũ đến giả thuyết sản phẩm có thể kiểm chứng.',
    'Open the bilingual dossier': 'Mở bộ tài liệu song ngữ', 'Try the clickable UI demo': 'Dùng thử bản demo giao diện',
    'Back to the project overview': 'Quay lại tổng quan dự án',
    'MeetUGo 2.0 proposal · review snapshot 20 Dec 2026': 'Đề xuất MeetUGo 2.0 · bản tổng hợp ngày 20/12/2026',
  };
  const selector = document.getElementById('languageSelect');
  const toggle = document.getElementById('languageToggle');
  const isOverview = Boolean(document.getElementById('brief'));
  const params = new URLSearchParams(window.location.search);

  function normalize(value) {
    const language = String(value || '').trim().toLowerCase().split(/[-_]/)[0];
    return supported.includes(language) ? language : null;
  }

  function detectLanguage() {
    const preferences = [
      ...(Array.isArray(navigator.languages) ? navigator.languages : []),
      navigator.language,
    ];
    for (const preference of preferences) {
      const language = normalize(preference);
      if (language) return language;
    }
    return 'en';
  }

  function getInitialLanguage() {
    const queryLanguage = normalize(params.get('lang'));
    if (queryLanguage) return queryLanguage;
    try {
      const savedLanguage = normalize(localStorage.getItem('meetugo-language-choice'));
      if (savedLanguage) return savedLanguage;
      // Older versions stored zh by default; preserve an old English choice but redetect that legacy default.
      const legacyLanguage = normalize(localStorage.getItem('meetugo-language'));
      if (legacyLanguage && legacyLanguage !== 'zh') return legacyLanguage;
    } catch (_) { /* Language preference is optional. */ }
    return detectLanguage();
  }

  function valueFor(node, language, suffix = '') {
    const preferred = node.dataset[`${language}${suffix}`];
    if (preferred) return preferred;
    if (language === 'vi' && suffix === '' && vietnameseByEnglish[node.dataset.en]) {
      return vietnameseByEnglish[node.dataset.en];
    }
    return node.dataset[`en${suffix}`] || node.dataset[`zh${suffix}`] || '';
  }

  let language = getInitialLanguage();

  function applyLanguage(nextLanguage, persist = false) {
    language = normalize(nextLanguage) || 'en';
    document.documentElement.lang = languageTags[language];

    document.querySelectorAll('[data-en][data-zh]').forEach((node) => {
      const localizedText = valueFor(node, language);
      node.textContent = localizedText;
      const hasVietnamese = Boolean(node.dataset.vi || vietnameseByEnglish[node.dataset.en]);
      if (language === 'vi' && !hasVietnamese) node.lang = 'en';
      else node.removeAttribute('lang');
    });

    document.querySelectorAll('[data-en-src], [data-zh-src]').forEach((node) => {
      node.setAttribute('src', valueFor(node, language, 'Src'));
    });
    document.querySelectorAll('[data-en-alt], [data-zh-alt]').forEach((node) => {
      node.setAttribute('alt', valueFor(node, language, 'Alt'));
    });
    document.querySelectorAll('[data-en-href], [data-zh-href]').forEach((node) => {
      node.setAttribute('href', valueFor(node, language, 'Href'));
    });

    if (selector) {
      selector.value = language;
      selector.setAttribute('aria-label', `${language === 'zh' ? '語言' : language === 'vi' ? 'Ngôn ngữ' : 'Language'}: ${languageNames[language]}`);
      selector.title = 'English · 繁體中文 · Tiếng Việt';
    }
    if (toggle) {
      const next = supported[(supported.indexOf(language) + 1) % supported.length];
      toggle.textContent = language === 'zh' ? '繁中' : language.toUpperCase();
      toggle.setAttribute('aria-label', `Language: ${languageNames[language]}. Select language to switch.`);
      toggle.title = `English · 繁體中文 · Tiếng Việt (next: ${languageNames[next]})`;
    }

    if (document.querySelector('.flow-main')) {
      document.title = language === 'zh'
        ? 'MeetUGo — 產品流程草圖'
        : language === 'vi' ? 'MeetUGo — Sơ đồ luồng sản phẩm' : 'MeetUGo — Product-flow sketches';
    }

    if (document.querySelector('#brief')) {
      if (language === 'zh') {
        document.title = 'MeetUGo 2.0 — 社群社交行程表';
        const description = document.querySelector('meta[name="description"]');
        if (description) description.content = 'MeetUGo 2.0 — 以社群為核心的社交行程表，讓人找到同行者。';
      } else if (language === 'vi') {
        document.title = 'MeetUGo 2.0 — Lịch kết nối cộng đồng';
        const description = document.querySelector('meta[name="description"]');
        if (description) description.content = 'MeetUGo 2.0 — lịch kết nối cộng đồng giúp mọi người tìm bạn đồng hành cho các kế hoạch.';
      } else {
        document.title = 'MeetUGo 2.0 — Community Social Calendar';
        const description = document.querySelector('meta[name="description"]');
        if (description) description.content = 'MeetUGo 2.0 — a community-first social calendar that helps people find companions for plans.';
      }
    }

    if (persist) {
      try { localStorage.setItem('meetugo-language-choice', language); } catch (_) { /* Language preference is optional. */ }
    }
  }

  if (selector) selector.addEventListener('change', (event) => applyLanguage(event.currentTarget.value, true));
  if (toggle) toggle.addEventListener('click', () => {
    const next = supported[(supported.indexOf(language) + 1) % supported.length];
    applyLanguage(next, true);
  });
  applyLanguage(language);
})();
