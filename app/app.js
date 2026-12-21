(() => {
  const STORAGE_KEY = 'meetugo.alpha.0_1';
  const NOTICE_KEY = 'meetugo.alpha.notice.dismissed';
  const i18n = window.MeetUGoI18n;
  const $ = (selector, scope = document) => scope.querySelector(selector);
  const $$ = (selector, scope = document) => [...scope.querySelectorAll(selector)];

  const copy = {
    en: {
      appTitle: 'MeetUGo Alpha — Community plans',
      metaDescription: 'MeetUGo Alpha — Find a plan in your community and make it easier to go together.',
      skipLink: 'Skip to main content', brandHome: 'MeetUGo home', mainNavigation: 'Main navigation',
      navPlans: 'Plans', navCommunities: 'Communities', navProgress: 'Build log', languageLabel: 'Language',
      createPlan: 'Create a plan', alphaNoticeLead: 'Alpha preview:',
      alphaNotice: 'Your data is stored only in this browser. There are no accounts or cross-device sync yet. Try the sample data first, and avoid entering sensitive personal information.',
      dismissNotice: 'Dismiss notice', heroKicker: 'Good plans are better together',
      heroTitleFirst: 'Turn “I want to go”', heroTitleSecond: 'into “let’s go together.”',
      heroDescription: 'Follow communities you care about, organize plans in one place, and make it easier for others to show they want to join.',
      productDirectionLabel: 'MeetUGo product direction', productOriginTitle: 'THE IDEA BEHIND MEETUGO',
      productOriginLine1: 'Not more events,', productOriginLine2: 'more people to go with.', projectAbout: 'About MeetUGo',
      summaryLabel: 'My summary', upcomingPlans: 'Upcoming plans', upcomingSoon: 'Coming up',
      myCommunities: 'My communities', joinedCount: 'Joined', myIntentions: 'My responses', localResponses: 'On this device',
      recentPlans: 'Upcoming plans', addPlan: 'Add a plan', filterPlans: 'Filter plans',
      filterAll: 'All plans', filterMine: 'My responses', filterByCommunity: 'Filter by community', allCommunities: 'All communities',
      calloutKicker: 'GOOD PLANS START IN A CIRCLE', calloutTitle: 'A good plan starts with a community.',
      calloutCopy: 'Find people who share your interests, then decide what to do together.', exploreCommunities: 'Explore communities',
      communitiesTitleFirst: 'Find your people,', communitiesTitleSecond: 'then make a plan.',
      communitiesDescription: 'Communities are the starting point for discovering plans on MeetUGo. In this Alpha, use the sample communities to try joining or creating one.',
      createCommunity: 'Create a community', communityFootnote: 'Membership is stored only in this browser. Accounts, invitations, and cloud sync are planned for a later stage.',
      footerProjectIntro: 'MeetUGo project overview ↗', footerDisclaimer: 'Alpha 0.1 · Sample data is not a real event or RSVP', footerProgress: 'View the build log',
      eventDialogKicker: 'MAKE A PLAN', eventDialogTitle: 'Create a shared plan', closeDialog: 'Close dialog',
      eventDialogCopy: 'Add the details so your community knows what you have in mind.', planName: 'Plan name',
      planNamePlaceholder: 'For example: Saturday bookshop visit', communityLabel: 'Community', dateTimeLabel: 'Date and time',
      locationLabel: 'Location or meeting point', locationPlaceholder: 'For example: District 1; meeting point to be confirmed',
      descriptionLabel: 'More details', eventDescriptionPlaceholder: 'What would you like to do? Anything to bring?',
      cancel: 'Cancel', eventFormFootnote: 'This plan appears only in the browser where it was created. It is not shared with other users.',
      communityDialogKicker: 'START A CIRCLE', communityDialogTitle: 'Create a community',
      communityDialogCopy: 'Create a small circle to explore who you might like to make plans with.',
      communityNameLabel: 'Community name', communityNamePlaceholder: 'For example: Saigon weekend walkers', cityLabel: 'City',
      topicLabel: 'Topic', topicPlaceholder: 'For example: outdoors, design', communityDescriptionLabel: 'About this community',
      communityDescriptionPlaceholder: 'Briefly describe what members might do together.',
      communityFormFootnote: 'This is a local demo; creating a community will not notify or invite anyone.',
      eventCountOne: 'plan', eventCountMany: 'plans',
      communityCount: '{joined} joined · {discover} to explore', sampleTag: 'Sample', createdTag: 'Your plan',
      intentGoingStatus: 'You marked “Going”', intentTogetherStatus: 'You are looking for company', intentEmptyStatus: 'No response yet',
      intentGoingButton: 'I’m going', intentGoingSelected: '✓ Going', intentTogetherButton: 'Looking for company', intentTogetherSelected: '✓ Looking',
      deleteEvent: 'Delete', deleteEventLabel: 'Delete {title}', unclassified: 'Uncategorized community',
      locationTbd: 'Location to be confirmed', eventEmptyMineTitle: 'You have not responded to a plan yet',
      eventEmptyMineCopy: 'Choose “I’m going” or “Looking for company” on a plan that interests you.',
      eventEmptyTitle: 'No upcoming plans here yet', eventEmptyCopy: 'Start a small plan and invite people in your community.',
      firstPlan: 'Create the first plan', sampleCommunityFallback: 'Interest community', communityDescriptionFallback: 'Add a short introduction so people know what this community might do together.',
      sampleCommunity: 'Sample community', localCreated: 'Created on this device', joinedButton: '✓ Joined', joinButton: 'Join community',
      storageUnavailable: 'Your browser could not save the data. Check available storage or privacy settings.',
      goingToast: 'Your interest in going has been recorded.', togetherToast: 'Your request to find company has been recorded.',
      responseRemovedToast: 'Your response has been removed.',
      communityJoinedToast: 'You joined “{name}”.', communityLeftToast: 'You left “{name}”.',
      planRemovedToast: 'The plan was removed from this device.', joinBeforePlanToast: 'Join or create a community before adding a plan.',
      futureDateToast: 'Choose a date and time in the future.', planCreatedToast: 'Plan created. It is stored only on this device.',
      communityCreatedToast: '“{name}” was created.', defaultCity: 'Ho Chi Minh City',
      demoDesignName: 'Saigon Coffee & Design', demoDesignCity: 'Ho Chi Minh City', demoDesignTopic: 'Coffee · Design',
      demoDesignDescription: 'Share favorite cafés, exhibitions, and fresh ideas around the city.',
      demoOutdoorsName: 'Easy Weekend Outdoors', demoOutdoorsCity: 'Ho Chi Minh City', demoOutdoorsTopic: 'Walks · Outdoors',
      demoOutdoorsDescription: 'Unhurried walks, short trips nearby, and relaxed outdoor plans.',
      demoReadingName: 'The City’s Reading Corner', demoReadingCity: 'Ho Chi Minh City', demoReadingTopic: 'Books · Culture',
      demoReadingDescription: 'Swap a recent favorite and meet new people who love to read.',
      demoEvent1Title: 'A slow coffee: let’s try a new café', demoEvent1Location: 'Thao Dien · Meeting point to be confirmed',
      demoEvent1Description: 'Pick a café that is new to everyone, enjoy a coffee, and catch up.',
      demoEvent2Title: 'Riverside walk and sunset', demoEvent2Location: 'Riverside path, District 2',
      demoEvent2Description: 'An easy stroll with no special gear needed. We can reschedule if it rains.',
      demoEvent3Title: 'Browse a weekend design market', demoEvent3Location: 'District 1 · Market entrance',
      demoEvent3Description: 'See what local creators are making; stay for as long as you like.',
    },
    zh: {
      appTitle: 'MeetUGo Alpha — 社群同行計畫',
      metaDescription: 'MeetUGo Alpha — 在信任的社群裡找到計畫，約人一起出發。',
      skipLink: '跳到主要內容', brandHome: 'MeetUGo 首頁', mainNavigation: '主要導覽',
      navPlans: '行程', navCommunities: '社群', navProgress: '開發進度', languageLabel: '語言',
      createPlan: '建立計畫', alphaNoticeLead: 'Alpha 試用版：',
      alphaNotice: '目前資料只儲存在這個瀏覽器，尚未支援帳號或跨裝置同步。請先用示範資料體驗流程，勿輸入敏感個資。',
      dismissNotice: '收起提醒', heroKicker: '社群裡的計畫，不必一個人去',
      heroTitleFirst: '把「想去」', heroTitleSecond: '變成「一起出發」。',
      heroDescription: '追蹤你在乎的社群，把計畫整理在一起，也讓同行意願更容易被看見。',
      productDirectionLabel: 'MeetUGo 產品方向', productOriginTitle: 'MEETUGO 的起點',
      productOriginLine1: '不是更多活動，', productOriginLine2: '而是有人陪你去。', projectAbout: '認識 MeetUGo',
      summaryLabel: '我的摘要', upcomingPlans: '接下來的計畫', upcomingSoon: '即將到來',
      myCommunities: '我的社群', joinedCount: '已加入', myIntentions: '我的回應', localResponses: '這台裝置上的回應',
      recentPlans: '最近的計畫', addPlan: '新增計畫', filterPlans: '篩選計畫',
      filterAll: '全部計畫', filterMine: '我有回應', filterByCommunity: '依社群篩選', allCommunities: '所有社群',
      calloutKicker: '好的計畫，從一個社群開始', calloutTitle: '好的計畫，從一個社群開始。',
      calloutCopy: '加入興趣相投的人，再一起決定下一個行程。', exploreCommunities: '探索社群',
      communitiesTitleFirst: '先找到同好，', communitiesTitleSecond: '再一起安排生活。',
      communitiesDescription: '社群是 MeetUGo 發現計畫的起點。Alpha 版先用示範社群體驗加入與建立流程。',
      createCommunity: '建立社群', communityFootnote: '社群加入狀態目前只保存在此瀏覽器。下一階段會加入帳號、邀請與雲端同步。',
      footerProjectIntro: 'MeetUGo 項目介紹 ↗', footerDisclaimer: 'Alpha 0.1 · 示範資料不代表真實活動或報名', footerProgress: '查看開發紀錄',
      eventDialogKicker: '建立同行計畫', eventDialogTitle: '建立同行計畫', closeDialog: '關閉',
      eventDialogCopy: '先把活動資訊整理好，社群成員就能知道你想約什麼。', planName: '計畫名稱',
      planNamePlaceholder: '例如：週六一起去逛書店', communityLabel: '所屬社群', dateTimeLabel: '日期與時間',
      locationLabel: '地點或集合點', locationPlaceholder: '例如：第一郡，集合點稍後確認',
      descriptionLabel: '補充說明', eventDescriptionPlaceholder: '想做什麼、需要帶什麼？',
      cancel: '取消', eventFormFootnote: '此計畫只會出現在建立它的瀏覽器；尚未分享給其他使用者。',
      communityDialogKicker: '建立社群', communityDialogTitle: '建立社群',
      communityDialogCopy: '先建立一個小圈子，測試你想和誰一起安排活動。',
      communityNameLabel: '社群名稱', communityNamePlaceholder: '例如：西貢週末散步團', cityLabel: '城市',
      topicLabel: '主題', topicPlaceholder: '例如：戶外、設計', communityDescriptionLabel: '社群介紹',
      communityDescriptionPlaceholder: '簡單描述這個社群想一起做什麼。',
      communityFormFootnote: '這是本機示意；建立後不會通知或邀請其他人。',
      eventCountOne: '個計畫', eventCountMany: '個計畫',
      communityCount: '已加入 {joined} 個 · 可探索 {discover} 個', sampleTag: '示範資料', createdTag: '社群計畫',
      intentGoingStatus: '你已標記「想去」', intentTogetherStatus: '你正在找人同行', intentEmptyStatus: '尚未回應',
      intentGoingButton: '我想去', intentGoingSelected: '✓ 想去', intentTogetherButton: '找人同行', intentTogetherSelected: '✓ 同行',
      deleteEvent: '刪除', deleteEventLabel: '刪除「{title}」', unclassified: '未分類社群',
      locationTbd: '地點待確認', eventEmptyMineTitle: '你還沒有回應任何計畫',
      eventEmptyMineCopy: '看到有興趣的活動，先按「我想去」或「找人同行」。',
      eventEmptyTitle: '這裡還沒有即將到來的計畫', eventEmptyCopy: '先建立一個小計畫，邀請社群裡的人一起參與。',
      firstPlan: '建立第一個計畫', sampleCommunityFallback: '興趣社群', communityDescriptionFallback: '為這個社群寫一段簡介，讓新成員知道可以一起做什麼。',
      sampleCommunity: '示範社群', localCreated: '本機建立', joinedButton: '✓ 已加入', joinButton: '加入社群',
      storageUnavailable: '瀏覽器無法儲存資料；可檢查儲存空間或隱私設定。',
      goingToast: '已記下你的想去意願。', togetherToast: '已記下你想找人同行。', responseRemovedToast: '已取消這個回應。',
      communityJoinedToast: '已加入「{name}」。', communityLeftToast: '已離開「{name}」。',
      planRemovedToast: '計畫已從這台裝置移除。', joinBeforePlanToast: '先加入或建立一個社群，再新增計畫。',
      futureDateToast: '請選擇未來的日期與時間。', planCreatedToast: '計畫已建立，資料只保存在這台裝置。',
      communityCreatedToast: '「{name}」已建立。', defaultCity: '胡志明市',
      demoDesignName: '西貢咖啡與設計', demoDesignCity: '胡志明市', demoDesignTopic: '咖啡・設計',
      demoDesignDescription: '分享喜歡的咖啡店、展覽和城市裡的新點子。',
      demoOutdoorsName: '週末戶外慢行', demoOutdoorsCity: '胡志明市', demoOutdoorsTopic: '散步・戶外',
      demoOutdoorsDescription: '不趕路的散步、近郊小旅行與輕鬆戶外活動。',
      demoReadingName: '城市裡的閱讀角', demoReadingCity: '胡志明市', demoReadingTopic: '閱讀・文化',
      demoReadingDescription: '交換一本最近喜歡的書，也認識新的閱讀夥伴。',
      demoEvent1Title: '週末慢慢喝：找一間新的咖啡店', demoEvent1Location: 'Thảo Điền，集合點待確認',
      demoEvent1Description: '選一間大家都沒去過的店，喝咖啡、聊最近在做的事。',
      demoEvent2Title: '河邊散步，順路看夕陽', demoEvent2Location: '第二郡河岸步道',
      demoEvent2Description: '輕鬆走一小段，不需要特別裝備；下雨就改期。',
      demoEvent3Title: '一起逛週末小型設計市集', demoEvent3Location: '第一郡，市集入口',
      demoEvent3Description: '看看本地創作者的作品，想逛多久都可以。',
    },
    vi: {
      appTitle: 'MeetUGo Alpha — Kế hoạch cộng đồng',
      metaDescription: 'MeetUGo Alpha — Tìm kế hoạch trong cộng đồng và rủ mọi người cùng tham gia.',
      skipLink: 'Bỏ qua đến nội dung chính', brandHome: 'Trang chủ MeetUGo', mainNavigation: 'Điều hướng chính',
      navPlans: 'Kế hoạch', navCommunities: 'Cộng đồng', navProgress: 'Nhật ký phát triển', languageLabel: 'Ngôn ngữ',
      createPlan: 'Tạo kế hoạch', alphaNoticeLead: 'Bản thử nghiệm Alpha:',
      alphaNotice: 'Dữ liệu chỉ được lưu trong trình duyệt này. Hiện chưa có tài khoản hoặc đồng bộ giữa các thiết bị. Hãy thử dữ liệu mẫu trước và tránh nhập thông tin cá nhân nhạy cảm.',
      dismissNotice: 'Ẩn thông báo', heroKicker: 'Kế hoạch vui hơn khi có bạn đồng hành',
      heroTitleFirst: 'Biến “muốn đi”', heroTitleSecond: 'thành “cùng nhau lên đường.”',
      heroDescription: 'Theo dõi những cộng đồng bạn quan tâm, sắp xếp kế hoạch ở một nơi và giúp mọi người dễ thể hiện mong muốn tham gia.',
      productDirectionLabel: 'Định hướng sản phẩm MeetUGo', productOriginTitle: 'Ý TƯỞNG CỦA MEETUGO',
      productOriginLine1: 'Không cần thêm sự kiện,', productOriginLine2: 'chỉ cần thêm bạn đồng hành.', projectAbout: 'Giới thiệu MeetUGo',
      summaryLabel: 'Tổng quan của tôi', upcomingPlans: 'Kế hoạch sắp tới', upcomingSoon: 'Sắp diễn ra',
      myCommunities: 'Cộng đồng của tôi', joinedCount: 'Đã tham gia', myIntentions: 'Phản hồi của tôi', localResponses: 'Trên thiết bị này',
      recentPlans: 'Kế hoạch sắp tới', addPlan: 'Thêm kế hoạch', filterPlans: 'Lọc kế hoạch',
      filterAll: 'Tất cả kế hoạch', filterMine: 'Phản hồi của tôi', filterByCommunity: 'Lọc theo cộng đồng', allCommunities: 'Tất cả cộng đồng',
      calloutKicker: 'KẾ HOẠCH HAY BẮT ĐẦU TỪ MỘT CỘNG ĐỒNG', calloutTitle: 'Một kế hoạch hay bắt đầu từ cộng đồng.',
      calloutCopy: 'Tìm những người cùng sở thích rồi cùng quyết định sẽ làm gì.', exploreCommunities: 'Khám phá cộng đồng',
      communitiesTitleFirst: 'Tìm người cùng sở thích,', communitiesTitleSecond: 'rồi cùng lên kế hoạch.',
      communitiesDescription: 'Cộng đồng là điểm khởi đầu để khám phá kế hoạch trên MeetUGo. Trong bản Alpha này, hãy dùng cộng đồng mẫu để thử tham gia hoặc tạo cộng đồng.',
      createCommunity: 'Tạo cộng đồng', communityFootnote: 'Trạng thái tham gia chỉ được lưu trong trình duyệt này. Tài khoản, lời mời và đồng bộ đám mây sẽ được xem xét ở giai đoạn sau.',
      footerProjectIntro: 'Tổng quan dự án MeetUGo ↗', footerDisclaimer: 'Alpha 0.1 · Dữ liệu mẫu không phải sự kiện hay đăng ký thật', footerProgress: 'Xem nhật ký phát triển',
      eventDialogKicker: 'LÊN KẾ HOẠCH', eventDialogTitle: 'Tạo kế hoạch cùng nhau', closeDialog: 'Đóng hộp thoại',
      eventDialogCopy: 'Thêm thông tin để mọi người trong cộng đồng biết bạn đang dự định làm gì.', planName: 'Tên kế hoạch',
      planNamePlaceholder: 'Ví dụ: Thứ Bảy cùng ghé hiệu sách', communityLabel: 'Cộng đồng', dateTimeLabel: 'Ngày và giờ',
      locationLabel: 'Địa điểm hoặc điểm hẹn', locationPlaceholder: 'Ví dụ: Quận 1; sẽ xác nhận điểm hẹn sau',
      descriptionLabel: 'Thông tin thêm', eventDescriptionPlaceholder: 'Bạn muốn làm gì? Cần mang theo gì không?',
      cancel: 'Hủy', eventFormFootnote: 'Kế hoạch chỉ xuất hiện trong trình duyệt đã tạo. Kế hoạch chưa được chia sẻ với người dùng khác.',
      communityDialogKicker: 'BẮT ĐẦU MỘT NHÓM', communityDialogTitle: 'Tạo cộng đồng',
      communityDialogCopy: 'Tạo một nhóm nhỏ để thử lên kế hoạch cùng những người bạn muốn kết nối.',
      communityNameLabel: 'Tên cộng đồng', communityNamePlaceholder: 'Ví dụ: Nhóm đi bộ cuối tuần Sài Gòn', cityLabel: 'Thành phố',
      topicLabel: 'Chủ đề', topicPlaceholder: 'Ví dụ: dã ngoại, thiết kế', communityDescriptionLabel: 'Giới thiệu cộng đồng',
      communityDescriptionPlaceholder: 'Mô tả ngắn gọn những hoạt động mọi người có thể cùng làm.',
      communityFormFootnote: 'Đây là bản minh họa trên thiết bị; tạo cộng đồng không gửi thông báo hay lời mời.',
      eventCountOne: 'kế hoạch', eventCountMany: 'kế hoạch',
      communityCount: '{joined} đã tham gia · {discover} có thể khám phá', sampleTag: 'Dữ liệu mẫu', createdTag: 'Kế hoạch của bạn',
      intentGoingStatus: 'Bạn đã chọn “Sẽ tham gia”', intentTogetherStatus: 'Bạn đang tìm người đi cùng', intentEmptyStatus: 'Chưa có phản hồi',
      intentGoingButton: 'Tôi sẽ tham gia', intentGoingSelected: '✓ Sẽ tham gia', intentTogetherButton: 'Tìm người đi cùng', intentTogetherSelected: '✓ Đang tìm bạn',
      deleteEvent: 'Xóa', deleteEventLabel: 'Xóa {title}', unclassified: 'Cộng đồng chưa phân loại',
      locationTbd: 'Địa điểm sẽ được xác nhận', eventEmptyMineTitle: 'Bạn chưa phản hồi kế hoạch nào',
      eventEmptyMineCopy: 'Chọn “Tôi sẽ tham gia” hoặc “Tìm người đi cùng” ở kế hoạch bạn quan tâm.',
      eventEmptyTitle: 'Chưa có kế hoạch sắp tới', eventEmptyCopy: 'Hãy tạo một kế hoạch nhỏ và rủ mọi người trong cộng đồng tham gia.',
      firstPlan: 'Tạo kế hoạch đầu tiên', sampleCommunityFallback: 'Cộng đồng sở thích', communityDescriptionFallback: 'Thêm phần giới thiệu ngắn để mọi người biết cộng đồng này có thể cùng làm gì.',
      sampleCommunity: 'Cộng đồng mẫu', localCreated: 'Tạo trên thiết bị này', joinedButton: '✓ Đã tham gia', joinButton: 'Tham gia cộng đồng',
      storageUnavailable: 'Không thể lưu dữ liệu trong trình duyệt. Hãy kiểm tra dung lượng hoặc cài đặt quyền riêng tư.',
      goingToast: 'Đã ghi nhận mong muốn tham gia của bạn.', togetherToast: 'Đã ghi nhận yêu cầu tìm người đi cùng.', responseRemovedToast: 'Đã hủy phản hồi này.',
      communityJoinedToast: 'Đã tham gia “{name}”.', communityLeftToast: 'Đã rời “{name}”.',
      planRemovedToast: 'Kế hoạch đã được xóa khỏi thiết bị này.', joinBeforePlanToast: 'Hãy tham gia hoặc tạo cộng đồng trước khi thêm kế hoạch.',
      futureDateToast: 'Vui lòng chọn ngày và giờ trong tương lai.', planCreatedToast: 'Đã tạo kế hoạch. Dữ liệu chỉ được lưu trên thiết bị này.',
      communityCreatedToast: 'Đã tạo “{name}”.', defaultCity: 'Thành phố Hồ Chí Minh',
      demoDesignName: 'Cà phê & Thiết kế Sài Gòn', demoDesignCity: 'Thành phố Hồ Chí Minh', demoDesignTopic: 'Cà phê · Thiết kế',
      demoDesignDescription: 'Chia sẻ quán cà phê yêu thích, triển lãm và ý tưởng mới trong thành phố.',
      demoOutdoorsName: 'Cuối tuần thong thả ngoài trời', demoOutdoorsCity: 'Thành phố Hồ Chí Minh', demoOutdoorsTopic: 'Đi bộ · Ngoài trời',
      demoOutdoorsDescription: 'Đi dạo thong thả, khám phá nơi gần thành phố và tham gia hoạt động ngoài trời nhẹ nhàng.',
      demoReadingName: 'Góc đọc sách giữa lòng thành phố', demoReadingCity: 'Thành phố Hồ Chí Minh', demoReadingTopic: 'Sách · Văn hóa',
      demoReadingDescription: 'Chia sẻ một cuốn sách bạn mới yêu thích và gặp gỡ những người thích đọc.',
      demoEvent1Title: 'Cà phê cuối tuần: thử một quán mới', demoEvent1Location: 'Thảo Điền · Điểm hẹn sẽ được xác nhận',
      demoEvent1Description: 'Chọn một quán mà mọi người chưa từng ghé, cùng uống cà phê và trò chuyện.',
      demoEvent2Title: 'Đi dạo ven sông và ngắm hoàng hôn', demoEvent2Location: 'Lối đi ven sông, Quận 2',
      demoEvent2Description: 'Đi bộ nhẹ nhàng, không cần chuẩn bị đặc biệt. Nếu trời mưa, nhóm có thể dời lịch.',
      demoEvent3Title: 'Khám phá phiên chợ thiết kế cuối tuần', demoEvent3Location: 'Quận 1 · Cổng vào khu chợ',
      demoEvent3Description: 'Khám phá sản phẩm của các nhà sáng tạo địa phương; bạn có thể ở lại bao lâu tùy thích.',
    },
  };

  const DEFAULT_CITIES = ['Ho Chi Minh City', '胡志明市', 'Thành phố Hồ Chí Minh'];
  const demoCommunityKeys = {
    'demo-design': { name: 'demoDesignName', city: 'demoDesignCity', topic: 'demoDesignTopic', description: 'demoDesignDescription' },
    'demo-outdoors': { name: 'demoOutdoorsName', city: 'demoOutdoorsCity', topic: 'demoOutdoorsTopic', description: 'demoOutdoorsDescription' },
    'demo-reading': { name: 'demoReadingName', city: 'demoReadingCity', topic: 'demoReadingTopic', description: 'demoReadingDescription' },
  };
  const demoEventKeys = {
    'demo-event-1': { title: 'demoEvent1Title', location: 'demoEvent1Location', description: 'demoEvent1Description' },
    'demo-event-2': { title: 'demoEvent2Title', location: 'demoEvent2Location', description: 'demoEvent2Description' },
    'demo-event-3': { title: 'demoEvent3Title', location: 'demoEvent3Location', description: 'demoEvent3Description' },
  };

  let language = i18n.initial();
  let activeFilter = 'all';
  let toastTimeout;

  const t = (key, values = {}) => {
    let message = copy[language][key] ?? copy.en[key] ?? key;
    Object.entries(values).forEach(([name, value]) => {
      message = message.replaceAll(`{${name}}`, String(value));
    });
    return message;
  };

  const dateAt = (daysAhead, hour, minute = 0) => {
    const date = new Date();
    date.setDate(date.getDate() + daysAhead);
    date.setHours(hour, minute, 0, 0);
    return date.toISOString();
  };

  const seedState = () => ({
    version: 1,
    communities: [
      { id: 'demo-design', name: 'Saigon Coffee & Design', city: 'Ho Chi Minh City', topic: 'Coffee · Design', description: 'Share favorite cafés, exhibitions, and fresh ideas around the city.', joined: true, sample: true },
      { id: 'demo-outdoors', name: 'Easy Weekend Outdoors', city: 'Ho Chi Minh City', topic: 'Walks · Outdoors', description: 'Unhurried walks, short trips nearby, and relaxed outdoor plans.', joined: true, sample: true },
      { id: 'demo-reading', name: 'The City’s Reading Corner', city: 'Ho Chi Minh City', topic: 'Books · Culture', description: 'Swap a recent favorite and meet new people who love to read.', joined: false, sample: true },
    ],
    events: [
      { id: 'demo-event-1', communityId: 'demo-design', title: 'A slow coffee: let’s try a new café', startsAt: dateAt(2, 9, 30), location: 'Thao Dien · Meeting point to be confirmed', description: 'Pick a café that is new to everyone, enjoy a coffee, and catch up.', sample: true },
      { id: 'demo-event-2', communityId: 'demo-outdoors', title: 'Riverside walk and sunset', startsAt: dateAt(4, 16, 0), location: 'Riverside path, District 2', description: 'An easy stroll with no special gear needed. We can reschedule if it rains.', sample: true },
      { id: 'demo-event-3', communityId: 'demo-design', title: 'Browse a weekend design market', startsAt: dateAt(6, 14, 0), location: 'District 1 · Market entrance', description: 'See what local creators are making; stay for as long as you like.', sample: true },
    ],
  });

  function readState() {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
      if (saved && saved.version === 1 && Array.isArray(saved.communities) && Array.isArray(saved.events)) return saved;
    } catch (_) { /* Recover from disabled storage or an older/corrupt local value. */ }
    return seedState();
  }

  let state = readState();

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
      return true;
    } catch (_) {
      showToast(t('storageUnavailable'));
      return false;
    }
  }

  function escapeHTML(value) {
    return String(value ?? '').replace(/[&<>"']/g, (character) => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
    }[character]));
  }

  function getCommunity(id) {
    return state.communities.find((community) => community.id === id);
  }

  function communityValue(community, field) {
    const key = community?.sample ? demoCommunityKeys[community.id]?.[field] : null;
    if (key) return t(key);
    return community?.[field] || '';
  }

  function eventValue(event, field) {
    const key = event?.sample ? demoEventKeys[event.id]?.[field] : null;
    if (key) return t(key);
    return event?.[field] || '';
  }

  function applyTranslations() {
    document.documentElement.lang = i18n.tags[language];
    $$('[data-i18n]').forEach((node) => { node.textContent = t(node.dataset.i18n); });
    $$('[data-i18n-placeholder]').forEach((node) => { node.placeholder = t(node.dataset.i18nPlaceholder); });
    $$('[data-i18n-aria-label]').forEach((node) => { node.setAttribute('aria-label', t(node.dataset.i18nAriaLabel)); });
    $$('[data-i18n-content]').forEach((node) => { node.setAttribute('content', t(node.dataset.i18nContent)); });
    const languageSelect = $('#languageSelect');
    languageSelect.value = language;
    languageSelect.setAttribute('aria-label', `${t('languageLabel')}: ${i18n.labels[language]}`);
    languageSelect.title = `English · 繁體中文 · Tiếng Việt`;
    const cityInput = $('#communityCity');
    if (cityInput && (!cityInput.value.trim() || DEFAULT_CITIES.includes(cityInput.value.trim()))) {
      cityInput.value = t('defaultCity');
    }
    document.title = t('appTitle');
  }

  function setLanguage(nextLanguage, persist = true) {
    language = i18n.normalize(nextLanguage) || 'en';
    if (persist) i18n.save(language);
    applyTranslations();
    if (state) render();
  }

  function dateParts(value) {
    const date = new Date(value);
    const locale = i18n.locales[language];
    const month = new Intl.DateTimeFormat(locale, { month: 'short' }).format(date);
    const day = new Intl.DateTimeFormat(locale, { day: '2-digit' }).format(date);
    const full = new Intl.DateTimeFormat(locale, { month: 'long', day: 'numeric', weekday: 'short' }).format(date);
    const time = new Intl.DateTimeFormat(locale, language === 'en'
      ? { hour: 'numeric', minute: '2-digit', hour12: true }
      : { hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).format(date);
    return { month, day, full, time };
  }

  function upcomingEvents() {
    const now = Date.now();
    const joined = new Set(state.communities.filter((community) => community.joined).map((community) => community.id));
    return state.events
      .filter((event) => joined.has(event.communityId) && new Date(event.startsAt).getTime() >= now)
      .sort((a, b) => new Date(a.startsAt) - new Date(b.startsAt));
  }

  function renderStats() {
    const events = upcomingEvents();
    $('#statUpcoming').textContent = events.length;
    $('#statCommunities').textContent = state.communities.filter((community) => community.joined).length;
    $('#statIntents').textContent = events.filter((event) => event.intent).length;
  }

  function renderCommunityFilters() {
    const select = $('#communityFilter');
    const selected = select.value;
    const joined = state.communities.filter((community) => community.joined);
    select.innerHTML = `<option value="all">${escapeHTML(t('allCommunities'))}</option>` + joined.map((community) =>
      `<option value="${escapeHTML(community.id)}">${escapeHTML(communityValue(community, 'name'))}</option>`).join('');
    if ([...select.options].some((option) => option.value === selected)) select.value = selected;

    const eventCommunity = $('#eventCommunity');
    eventCommunity.innerHTML = joined.map((community) =>
      `<option value="${escapeHTML(community.id)}">${escapeHTML(communityValue(community, 'name'))}</option>`).join('');
    const hasJoined = joined.length > 0;
    eventCommunity.disabled = !hasJoined;
    $('#openEventDialog').disabled = !hasJoined;
    $('#openEventDialogSmall').disabled = !hasJoined;
  }

  function eventCard(event) {
    const community = getCommunity(event.communityId);
    const date = dateParts(event.startsAt);
    const intent = event.intent || '';
    const intentText = intent === 'going' ? t('intentGoingStatus') : intent === 'together' ? t('intentTogetherStatus') : t('intentEmptyStatus');
    const intentGoing = intent === 'going' ? t('intentGoingSelected') : t('intentGoingButton');
    const intentTogether = intent === 'together' ? t('intentTogetherSelected') : t('intentTogetherButton');
    const isSample = event.sample
      ? `<span class="event-tag">${escapeHTML(t('sampleTag'))}</span>`
      : `<span class="event-tag event-tag-created">${escapeHTML(t('createdTag'))}</span>`;
    const title = eventValue(event, 'title');
    const location = eventValue(event, 'location') || t('locationTbd');
    const description = eventValue(event, 'description');
    const communityName = community ? communityValue(community, 'name') : t('unclassified');
    const removeButton = event.localCreated
      ? `<button class="delete-event" type="button" data-delete-event="${escapeHTML(event.id)}" aria-label="${escapeHTML(t('deleteEventLabel', { title }))}">${escapeHTML(t('deleteEvent'))}</button>`
      : '';
    return `<article class="event-card">
      <div class="event-topline"><span class="event-community"><span class="community-dot"></span>${escapeHTML(communityName)}</span>${isSample}</div>
      <div class="event-main"><div class="date-block" aria-label="${escapeHTML(date.full)}"><span class="date-month">${escapeHTML(date.month)}</span><span class="date-day">${escapeHTML(date.day)}</span></div>
        <div class="event-copy"><h3>${escapeHTML(title)}</h3>
          <div class="event-meta"><span><span aria-hidden="true">◷</span>${escapeHTML(date.full)} · ${escapeHTML(date.time)}</span><span><span aria-hidden="true">⌖</span>${escapeHTML(location)}</span></div>
          ${description ? `<p class="event-description">${escapeHTML(description)}</p>` : ''}
        </div>
      </div>
      <hr class="event-divider">
      <div class="event-bottom"><span class="intent-note ${intent ? 'has-intent' : ''}">${escapeHTML(intentText)}</span>
        <div class="intent-actions"><button class="intent-button ${intent === 'going' ? 'is-on' : ''}" type="button" data-intent="going" data-event-id="${escapeHTML(event.id)}" aria-pressed="${intent === 'going'}">${escapeHTML(intentGoing)}</button><button class="intent-button is-together ${intent === 'together' ? 'is-on' : ''}" type="button" data-intent="together" data-event-id="${escapeHTML(event.id)}" aria-pressed="${intent === 'together'}">${escapeHTML(intentTogether)}</button>${removeButton}</div>
      </div>
    </article>`;
  }

  function renderEvents() {
    const selectedCommunity = $('#communityFilter').value;
    let events = upcomingEvents();
    if (activeFilter === 'mine') events = events.filter((event) => event.intent);
    if (selectedCommunity !== 'all') events = events.filter((event) => event.communityId === selectedCommunity);
    const count = new Intl.NumberFormat(i18n.locales[language]).format(events.length);
    $('#eventCount').textContent = `${count} ${t(events.length === 1 ? 'eventCountOne' : 'eventCountMany')}`;
    const list = $('#eventList');
    if (!events.length) {
      const mine = activeFilter === 'mine';
      list.innerHTML = `<div class="empty-state"><span class="empty-icon" aria-hidden="true">✳</span><h3>${escapeHTML(t(mine ? 'eventEmptyMineTitle' : 'eventEmptyTitle'))}</h3><p>${escapeHTML(t(mine ? 'eventEmptyMineCopy' : 'eventEmptyCopy'))}</p><button class="button button-secondary" type="button" id="emptyCreateButton">${escapeHTML(t('firstPlan'))} <span aria-hidden="true">→</span></button></div>`;
      $('#emptyCreateButton')?.addEventListener('click', openEventDialog);
      return;
    }
    list.innerHTML = events.map(eventCard).join('');
    $$('[data-intent]', list).forEach((button) => button.addEventListener('click', () => setIntent(button.dataset.eventId, button.dataset.intent)));
    $$('[data-delete-event]', list).forEach((button) => button.addEventListener('click', () => deleteEvent(button.dataset.deleteEvent)));
  }

  function renderCommunities() {
    const joined = state.communities.filter((community) => community.joined);
    const discover = state.communities.filter((community) => !community.joined);
    const ordered = [...joined, ...discover];
    const formatter = new Intl.NumberFormat(i18n.locales[language]);
    $('#communityCount').textContent = t('communityCount', {
      joined: formatter.format(joined.length),
      discover: formatter.format(discover.length),
    });
    $('#communityList').innerHTML = ordered.map((community, index) => {
      const name = communityValue(community, 'name') || t('sampleCommunityFallback');
      const topic = communityValue(community, 'topic') || t('sampleCommunityFallback');
      const description = communityValue(community, 'description') || t('communityDescriptionFallback');
      const city = communityValue(community, 'city') || t('defaultCity');
      const kind = community.sample ? t('sampleCommunity') : t('localCreated');
      return `<article class="community-card ${community.joined ? 'is-joined' : ''}">
        <div class="community-card-top"><span class="community-icon" aria-hidden="true">${['✳', '⌁', '◒', '◇'][index % 4]}</span><span class="community-topic">${escapeHTML(topic)}</span></div>
        <h3>${escapeHTML(name)}</h3><p>${escapeHTML(description)}</p>
        <span class="community-details">⌖ ${escapeHTML(city)} · ${escapeHTML(kind)}</span>
        <button class="button ${community.joined ? 'is-joined' : 'button-secondary'}" type="button" data-community-id="${escapeHTML(community.id)}" data-joined="${community.joined}">${community.joined ? escapeHTML(t('joinedButton')) : escapeHTML(t('joinButton'))}</button>
      </article>`;
    }).join('');
    $$('[data-community-id]', $('#communityList')).forEach((button) => button.addEventListener('click', () => toggleCommunity(button.dataset.communityId)));
  }

  function render() {
    renderCommunityFilters();
    renderStats();
    renderEvents();
    renderCommunities();
  }

  function showToast(message) {
    const toast = $('#toast');
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add('is-visible');
    window.clearTimeout(toastTimeout);
    toastTimeout = window.setTimeout(() => toast.classList.remove('is-visible'), 2600);
  }

  function switchView(name) {
    const isPlans = name === 'plans';
    $('#plansView').hidden = !isPlans;
    $('#communitiesView').hidden = isPlans;
    $$('[data-view]').forEach((button) => {
      const selected = button.dataset.view === name;
      button.classList.toggle('is-active', selected);
      if (selected) button.setAttribute('aria-current', 'page');
      else button.removeAttribute('aria-current');
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function setIntent(eventId, intent) {
    const event = state.events.find((item) => item.id === eventId);
    if (!event) return;
    event.intent = event.intent === intent ? '' : intent;
    saveState();
    render();
    showToast(event.intent ? t(intent === 'going' ? 'goingToast' : 'togetherToast') : t('responseRemovedToast'));
  }

  function toggleCommunity(id) {
    const community = getCommunity(id);
    if (!community) return;
    community.joined = !community.joined;
    saveState();
    render();
    showToast(t(community.joined ? 'communityJoinedToast' : 'communityLeftToast', { name: communityValue(community, 'name') }));
  }

  function deleteEvent(id) {
    const event = state.events.find((item) => item.id === id);
    if (!event || !event.localCreated) return;
    state.events = state.events.filter((item) => item.id !== id);
    saveState();
    render();
    showToast(t('planRemovedToast'));
  }

  function openEventDialog() {
    const dialog = $('#eventDialog');
    if (!state.communities.some((community) => community.joined)) {
      showToast(t('joinBeforePlanToast'));
      switchView('communities');
      return;
    }
    $('#eventStart').value = toLocalInput(dateAt(2, 10));
    dialog.showModal();
    $('#eventTitle').focus();
  }

  function openCommunityDialog() {
    $('#communityDialog').showModal();
    $('#communityName').focus();
  }

  function toLocalInput(isoValue) {
    const date = new Date(isoValue);
    const offsetDate = new Date(date.getTime() - date.getTimezoneOffset() * 60000);
    return offsetDate.toISOString().slice(0, 16);
  }

  function bindEvents() {
    $$('[data-view]').forEach((button) => button.addEventListener('click', () => switchView(button.dataset.view)));
    $$('[data-switch-view]').forEach((button) => button.addEventListener('click', () => switchView(button.dataset.switchView)));
    $('#languageSelect').addEventListener('change', (event) => setLanguage(event.currentTarget.value));
    $('#openEventDialog').addEventListener('click', openEventDialog);
    $('#openEventDialogSmall').addEventListener('click', openEventDialog);
    $('#openCommunityDialog').addEventListener('click', openCommunityDialog);
    $$('[data-close-dialog]').forEach((button) => button.addEventListener('click', () => $(`#${button.dataset.closeDialog}`).close()));
    $('#communityFilter').addEventListener('change', renderEvents);
    $$('.filter-button').forEach((button) => button.addEventListener('click', () => {
      activeFilter = button.dataset.filter;
      $$('.filter-button').forEach((item) => {
        const selected = item === button;
        item.classList.toggle('is-selected', selected);
        item.setAttribute('aria-pressed', String(selected));
      });
      renderEvents();
    }));

    $('#eventForm').addEventListener('submit', (event) => {
      event.preventDefault();
      const form = new FormData(event.currentTarget);
      const startsAt = new Date(String(form.get('startsAt')));
      if (Number.isNaN(startsAt.getTime()) || startsAt.getTime() < Date.now()) {
        showToast(t('futureDateToast'));
        return;
      }
      const id = window.crypto?.randomUUID ? window.crypto.randomUUID() : `${Date.now()}-${Math.random().toString(16).slice(2)}`;
      state.events.push({
        id: `plan-${id}`,
        communityId: String(form.get('communityId')),
        title: String(form.get('title')).trim(),
        startsAt: startsAt.toISOString(),
        location: String(form.get('location')).trim(),
        description: String(form.get('description')).trim(),
        localCreated: true,
      });
      activeFilter = 'all';
      $('#communityFilter').value = 'all';
      $$('.filter-button').forEach((button) => {
        const selected = button.dataset.filter === 'all';
        button.classList.toggle('is-selected', selected);
        button.setAttribute('aria-pressed', String(selected));
      });
      saveState();
      event.currentTarget.reset();
      $('#eventDialog').close();
      render();
      showToast(t('planCreatedToast'));
    });

    $('#communityForm').addEventListener('submit', (event) => {
      event.preventDefault();
      const form = new FormData(event.currentTarget);
      const name = String(form.get('name')).trim();
      if (!name) return;
      const id = window.crypto?.randomUUID ? window.crypto.randomUUID() : `${Date.now()}-${Math.random().toString(16).slice(2)}`;
      const city = String(form.get('city')).trim() || t('defaultCity');
      state.communities.unshift({
        id: `circle-${id}`,
        name,
        city,
        topic: String(form.get('topic')).trim() || t('sampleCommunityFallback'),
        description: String(form.get('description')).trim(),
        joined: true,
        localCreated: true,
      });
      saveState();
      event.currentTarget.reset();
      $('#communityCity').value = t('defaultCity');
      $('#communityDialog').close();
      render();
      showToast(t('communityCreatedToast', { name }));
    });

    $('#dismissNotice').addEventListener('click', () => {
      $('#dismissNotice').closest('.local-notice').remove();
      try { localStorage.setItem(NOTICE_KEY, '1'); } catch (_) { /* Non-essential preference. */ }
    });
    try {
      if (localStorage.getItem(NOTICE_KEY) === '1') $('.local-notice').remove();
    } catch (_) { /* Keep the notice visible when storage is unavailable. */ }
  }

  function refreshExpiredSamples() {
    let changed = false;
    const now = Date.now();
    state.events.forEach((event, index) => {
      if (event.sample && new Date(event.startsAt).getTime() < now) {
        event.startsAt = dateAt(index + 2, [9, 16, 14][index % 3]);
        changed = true;
      }
    });
    if (changed) saveState();
  }

  applyTranslations();
  bindEvents();
  refreshExpiredSamples();
  render();
})();
