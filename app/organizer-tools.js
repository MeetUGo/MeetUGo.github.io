(() => {
  const MAX_OPTIONS = 20;
  const copy = {
    en: {
      eyebrow: 'ORGANIZER TOOLKIT', title: 'Tools for every activity',
      intro: 'Keep event management separate from your personal schedule. Install trusted tools for a community, then use them on its activities.',
      marketplace: 'Tool marketplace', marketplaceCopy: 'A growing catalog for organizers. Each installation is scoped to one community.',
      chooseCommunity: 'Install for a community', chooseCommunityPlaceholder: 'Choose a community',
      noApprovedCommunity: 'You need an approved community that you manage before you can install tools.',
      openManagement: 'Open activity management', organizerRequired: 'Organizer access is required to install this tool.',
      free: 'Free', paid: 'Paid', installed: 'Installed', installFree: 'Install free tool', working: 'Working…',
      paymentsUnavailable: 'Paid checkout is not available yet', paidNote: 'Developers can submit free or paid catalog listings. Prices are informational; checkout and payouts are not enabled.',
      byPublisher: 'By {name}', noTools: 'No tools are published yet.', toolName: 'People & items voting',
      votingSummary: 'Create a single- or multi-choice poll for people or items on a community activity. Voters see aggregate results, never other people’s ballots.',
      platformTool: 'MeetUGo tool', supportedTool: 'Available now', futureRuntime: 'This tool runtime is not available yet.',
      activityPolls: 'Activity voting', activityPollsCopy: 'Choose an activity you belong to or manage to see its polls and results.',
      chooseActivity: 'Activity', chooseActivityPlaceholder: 'Choose an activity', noActivities: 'No eligible community activities are available for this account yet.',
      installFirst: 'Install the free voting tool for this community to create polls.',
      pollLoadFailed: 'Polls could not be loaded. Check your account access and try again.',
      pollEmpty: 'There are no polls for this activity yet.', pollPeople: 'Vote for people', pollItems: 'Vote for items',
      pollOpen: 'Open', pollClosed: 'Closed', voterCount: '{count} voters', voteCount: '{count} votes',
      yourBallot: 'Your choices', submitVote: 'Save my vote', voteSaved: 'Your vote was saved.',
      closePoll: 'Close poll', closeConfirm: 'Close this poll now? New votes will no longer be accepted.',
      resultsPrivate: 'Results stay hidden until you vote or the poll closes. Voter names are never shown.',
      resultsVisible: 'Aggregate results only · voter identities stay private.',
      noLongerOpen: 'This poll is closed.',
      createPoll: 'Create a poll', createPollCopy: 'Polls are limited to signed-in members of this activity’s community.',
      pollTitle: 'Question', pollTitlePlaceholder: 'For example: Who should lead the next walk?',
      pollDescription: 'More details (optional)', pollType: 'Vote on', people: 'People', items: 'Items / ideas',
      pollOptions: 'Choices · one per line', pollOptionsPlaceholder: 'Enter at least two choices, one per line',
      maxChoices: 'Choices per voter', oneChoice: 'One choice', upToChoices: 'Up to {count}',
      closesAt: 'Close at (optional)', createPollButton: 'Publish poll',
      pollCreated: 'Poll published.', pollValidation: 'Add a question and at least two different choices (up to 20).',
      pollCloseFuture: 'The closing time must be in the future.', votingToolTitle: 'People & items voting',
      developer: 'Developer account', developerCopy: 'Apply with your existing MeetUGo account. Developer access is separate from organizer access and is reviewed by the platform.',
      developerName: 'Public developer name', developerBio: 'What would you like to build?', developerBioPlaceholder: 'Describe your tools and who they help. Do not include private data.',
      developerWebsite: 'Website or portfolio (optional)', developerApply: 'Apply for a developer account',
      developerPending: 'Your developer application is waiting for review.',
      developerApproved: 'Developer account approved. You can submit tool listings; third-party code execution and paid checkout/payouts are not enabled.',
      listingTitle: 'Submit a tool listing', listingCopy: 'Submit free or paid catalog details for platform review. Listings do not execute third-party code; payments are not enabled.',
      listingSlug: 'Unique URL slug', listingSlugHint: 'Use lowercase letters, numbers, and hyphens; 2–63 characters.',
      listingName: 'Tool name', listingSummary: 'What does this tool do?', listingCategory: 'Category',
      categoryVoting: 'Voting', categoryPlanning: 'Planning', categoryEngagement: 'Engagement', categoryOther: 'Other',
      listingPricing: 'Pricing', listingPrice: 'Price', listingCurrency: 'Currency code', submitListing: 'Submit listing for review',
      toolSubmitted: 'Tool listing submitted for review.', developerToolsTitle: 'Your tool listings',
      listingPending: 'Pending review', listingPublished: 'Published in the catalog. Runtime or checkout may still be unavailable.',
      listingRejected: 'Not approved. Update the details and resubmit using the same slug.',
      listingValidation: 'Check the slug and price. Paid listings need a positive amount and three-letter currency code.',
      listingSlugUnavailable: 'That slug is already in use. Choose a different one.',
      toolAdminTitle: 'Tool listings to review', noToolApplications: 'There are no tool listings waiting for review.',
      toolReviewSaved: 'Tool listing review saved.',
      developerDeclined: 'Your last application was declined. You can update the details and apply again.',
      developerSuspended: 'Developer access is paused. Contact the platform team for review.',
      developerSubmitted: 'Developer application submitted for review.', developerAdminTitle: 'Developer applications to review',
      noDeveloperApplications: 'There are no developer applications waiting for review.', approve: 'Approve', decline: 'Decline',
      reviewSaved: 'Application review saved.', signedOutTitle: 'Sign in to use the tool marketplace',
      signedOutCopy: 'Use your existing MeetUGo account to apply as a developer, install free tools, or vote in your communities.',
      signIn: 'Open account', signInRequired: 'Please sign in to continue.', loadFailed: 'The tool marketplace could not be loaded.',
      actionFailed: 'That action could not be completed. Please check your access and try again.',
      applicationExists: 'An application already exists for this account.',
      roleScope: 'Developer status does not grant organizer or administrator permissions.',
      voteEntry: 'Vote', noVotingTool: 'Voting is not installed for this community yet.',
    },
    zh: {
      eyebrow: '主辦人工具', title: '為每場活動準備好用工具',
      intro: '活動管理與個人行程分開。為社群安裝合適工具，再用於該社群的活動。',
      marketplace: '工具市集', marketplaceCopy: '為活動主辦人準備的工具目錄；每個工具都安裝在個別社群。',
      chooseCommunity: '安裝至社群', chooseCommunityPlaceholder: '選擇社群',
      noApprovedCommunity: '請先建立或管理至少一個已核准的社群，才能安裝工具。',
      openManagement: '前往活動管理', organizerRequired: '安裝工具需要該社群的主辦人權限。',
      free: '免費', paid: '付費', installed: '已安裝', installFree: '安裝免費工具', working: '處理中…',
      paymentsUnavailable: '付費結帳尚未開放', paidNote: '開發者可提交免費或付費工具目錄資料；價格僅供參考，目前尚未啟用結帳與開發者收款。',
      byPublisher: '由 {name} 提供', noTools: '目前還沒有已發布的工具。', toolName: '人物／項目投票',
      votingSummary: '在社群活動建立人物或項目投票，可單選或多選。投票者只會看到彙總結果，不會看到其他人的選票。',
      platformTool: 'MeetUGo 平台工具', supportedTool: '目前可使用', futureRuntime: '此工具執行環境尚未開放。',
      activityPolls: '活動投票', activityPollsCopy: '選擇你已加入或有權管理的活動，查看投票與結果。',
      chooseActivity: '活動', chooseActivityPlaceholder: '選擇活動', noActivities: '目前沒有可供此帳號查看的社群活動。',
      installFirst: '請先為此社群安裝免費投票工具，才能建立投票。',
      pollLoadFailed: '無法載入投票，請確認帳號權限後再試一次。',
      pollEmpty: '此活動目前沒有投票。', pollPeople: '投票選人', pollItems: '投票選項目',
      pollOpen: '開放中', pollClosed: '已結束', voterCount: '{count} 人投票', voteCount: '{count} 票',
      yourBallot: '你的選擇', submitVote: '送出我的選票', voteSaved: '已儲存你的選票。',
      closePoll: '結束投票', closeConfirm: '確定現在結束投票嗎？結束後將不能再投票。',
      resultsPrivate: '投票前或投票結束前不顯示結果；任何人都看不到投票者身份。',
      resultsVisible: '僅顯示彙總結果 · 投票者身份保持私密。',
      noLongerOpen: '此投票已結束。',
      createPoll: '建立投票', createPollCopy: '只有登入且屬於此活動社群的成員可以投票。',
      pollTitle: '問題', pollTitlePlaceholder: '例如：下次散步由誰帶隊？',
      pollDescription: '補充說明（選填）', pollType: '投票對象', people: '人物', items: '項目／點子',
      pollOptions: '選項 · 每行一項', pollOptionsPlaceholder: '請輸入至少兩個選項，每行一項',
      maxChoices: '每人可選項數', oneChoice: '單選', upToChoices: '最多 {count} 項',
      closesAt: '截止時間（選填）', createPollButton: '發布投票',
      pollCreated: '投票已發布。', pollValidation: '請輸入問題及至少兩個不重複選項（最多 20 個）。',
      pollCloseFuture: '截止時間必須晚於現在。', votingToolTitle: '人物／項目投票',
      developer: '開發者帳號', developerCopy: '使用你現有的 MeetUGo 帳號申請。開發者權限與主辦人權限分開，並由平台審核。',
      developerName: '公開開發者名稱', developerBio: '你想開發什麼工具？', developerBioPlaceholder: '簡介工具方向與服務對象；請勿填寫私人資料。',
      developerWebsite: '網站或作品集（選填）', developerApply: '申請開發者帳號',
      developerPending: '開發者申請等待審核中。',
      developerApproved: '開發者帳號已核准，可提交工具目錄資料；目前不執行第三方程式碼，也未開放付費結帳或收款。',
      listingTitle: '提交工具上架資料', listingCopy: '提交免費或付費工具目錄資料供平台審核。目錄項目不會執行第三方程式碼，付款功能尚未開放。',
      listingSlug: '唯一網址代稱', listingSlugHint: '使用小寫英文字母、數字及連字號，長度 2–63 字元。',
      listingName: '工具名稱', listingSummary: '工具用途', listingCategory: '分類',
      categoryVoting: '投票', categoryPlanning: '規劃', categoryEngagement: '互動', categoryOther: '其他',
      listingPricing: '定價方式', listingPrice: '價格', listingCurrency: '幣別代碼', submitListing: '送出上架資料審核',
      toolSubmitted: '工具上架資料已送交審核。', developerToolsTitle: '你的工具上架資料',
      listingPending: '審核中', listingPublished: '已發布至目錄；執行環境或結帳可能尚未開放。',
      listingRejected: '未獲核准；修改資料後可使用相同代稱重新送審。',
      listingValidation: '請檢查網址代稱與價格；付費工具需填正數及三字母幣別代碼。',
      listingSlugUnavailable: '此網址代稱已被使用，請改用其他代稱。',
      toolAdminTitle: '待審核的工具上架資料', noToolApplications: '目前沒有待審核的工具上架資料。',
      toolReviewSaved: '工具上架審核結果已儲存。',
      developerDeclined: '上次申請未獲核准，你可以修改資料後重新申請。',
      developerSuspended: '開發者權限目前暫停，請聯繫平台管理團隊。',
      developerSubmitted: '開發者申請已送出，等待平台審核。', developerAdminTitle: '待審核的開發者申請',
      noDeveloperApplications: '目前沒有待審核的開發者申請。', approve: '核准', decline: '拒絕',
      reviewSaved: '申請審核結果已儲存。', signedOutTitle: '登入以使用工具市集',
      signedOutCopy: '使用現有 MeetUGo 帳號申請開發者、安裝免費工具，或參與社群投票。',
      signIn: '開啟帳號', signInRequired: '請先登入再繼續。', loadFailed: '無法載入工具市集。',
      actionFailed: '操作未完成，請確認權限後再試一次。',
      applicationExists: '此帳號已有開發者申請。',
      roleScope: '開發者身分不會取得主辦人或管理員權限。',
      voteEntry: '投票', noVotingTool: '此社群尚未安裝投票工具。',
    },
    vi: {
      eyebrow: 'CÔNG CỤ TỔ CHỨC', title: 'Công cụ hữu ích cho mọi hoạt động',
      intro: 'Tách quản lý hoạt động khỏi lịch cá nhân. Cài công cụ cho từng cộng đồng rồi dùng trong các hoạt động của cộng đồng đó.',
      marketplace: 'Chợ công cụ', marketplaceCopy: 'Danh mục công cụ dành cho người tổ chức; mỗi công cụ được cài riêng cho một cộng đồng.',
      chooseCommunity: 'Cài cho cộng đồng', chooseCommunityPlaceholder: 'Chọn cộng đồng',
      noApprovedCommunity: 'Bạn cần quản lý một cộng đồng đã được duyệt trước khi cài công cụ.',
      openManagement: 'Mở quản lý hoạt động', organizerRequired: 'Cần quyền tổ chức cộng đồng để cài công cụ này.',
      free: 'Miễn phí', paid: 'Trả phí', installed: 'Đã cài', installFree: 'Cài công cụ miễn phí', working: 'Đang xử lý…',
      paymentsUnavailable: 'Thanh toán chưa khả dụng', paidNote: 'Nhà phát triển có thể gửi thông tin danh mục miễn phí hoặc trả phí. Giá chỉ để tham khảo; thanh toán và chi trả chưa được bật.',
      byPublisher: 'Bởi {name}', noTools: 'Chưa có công cụ nào được phát hành.', toolName: 'Bình chọn người và hạng mục',
      votingSummary: 'Tạo bình chọn một hoặc nhiều lựa chọn cho người hoặc hạng mục trong hoạt động cộng đồng. Người bình chọn chỉ thấy kết quả tổng hợp, không thấy phiếu của người khác.',
      platformTool: 'Công cụ MeetUGo', supportedTool: 'Có thể dùng ngay', futureRuntime: 'Môi trường chạy công cụ này chưa khả dụng.',
      activityPolls: 'Bình chọn hoạt động', activityPollsCopy: 'Chọn hoạt động bạn tham gia hoặc quản lý để xem bình chọn và kết quả.',
      chooseActivity: 'Hoạt động', chooseActivityPlaceholder: 'Chọn hoạt động', noActivities: 'Tài khoản này hiện chưa có hoạt động cộng đồng phù hợp.',
      installFirst: 'Hãy cài công cụ bình chọn miễn phí cho cộng đồng này trước khi tạo bình chọn.',
      pollLoadFailed: 'Không thể tải bình chọn. Hãy kiểm tra quyền tài khoản rồi thử lại.',
      pollEmpty: 'Hoạt động này chưa có bình chọn.', pollPeople: 'Bình chọn người', pollItems: 'Bình chọn hạng mục',
      pollOpen: 'Đang mở', pollClosed: 'Đã đóng', voterCount: '{count} người bình chọn', voteCount: '{count} phiếu',
      yourBallot: 'Lựa chọn của bạn', submitVote: 'Lưu phiếu của tôi', voteSaved: 'Đã lưu phiếu của bạn.',
      closePoll: 'Đóng bình chọn', closeConfirm: 'Đóng bình chọn ngay? Sau đó sẽ không nhận thêm phiếu.',
      resultsPrivate: 'Kết quả được ẩn cho đến khi bạn bỏ phiếu hoặc bình chọn kết thúc. Danh tính người bỏ phiếu luôn riêng tư.',
      resultsVisible: 'Chỉ hiển thị kết quả tổng hợp · danh tính người bỏ phiếu được giữ riêng tư.',
      noLongerOpen: 'Bình chọn này đã đóng.',
      createPoll: 'Tạo bình chọn', createPollCopy: 'Chỉ thành viên đã đăng nhập của cộng đồng này mới được bình chọn.',
      pollTitle: 'Câu hỏi', pollTitlePlaceholder: 'Ví dụ: Ai sẽ dẫn đầu chuyến đi bộ tiếp theo?',
      pollDescription: 'Thông tin thêm (không bắt buộc)', pollType: 'Bình chọn', people: 'Người', items: 'Hạng mục / ý tưởng',
      pollOptions: 'Lựa chọn · mỗi dòng một mục', pollOptionsPlaceholder: 'Nhập ít nhất hai lựa chọn, mỗi dòng một mục',
      maxChoices: 'Số lựa chọn mỗi người', oneChoice: 'Một lựa chọn', upToChoices: 'Tối đa {count}',
      closesAt: 'Thời gian đóng (không bắt buộc)', createPollButton: 'Đăng bình chọn',
      pollCreated: 'Đã đăng bình chọn.', pollValidation: 'Nhập câu hỏi và ít nhất hai lựa chọn khác nhau (tối đa 20).',
      pollCloseFuture: 'Thời gian đóng phải ở trong tương lai.', votingToolTitle: 'Bình chọn người và hạng mục',
      developer: 'Tài khoản nhà phát triển', developerCopy: 'Nộp đơn bằng tài khoản MeetUGo hiện tại. Quyền nhà phát triển tách biệt với quyền tổ chức và sẽ được nền tảng xét duyệt.',
      developerName: 'Tên nhà phát triển công khai', developerBio: 'Bạn muốn phát triển công cụ nào?', developerBioPlaceholder: 'Mô tả công cụ và người dùng mục tiêu; không nhập dữ liệu riêng tư.',
      developerWebsite: 'Trang web hoặc hồ sơ sản phẩm (không bắt buộc)', developerApply: 'Đăng ký tài khoản nhà phát triển',
      developerPending: 'Đơn đăng ký nhà phát triển đang chờ duyệt.',
      developerApproved: 'Tài khoản nhà phát triển đã được duyệt. Bạn có thể gửi thông tin công cụ; mã bên thứ ba và thanh toán chưa được hỗ trợ.',
      listingTitle: 'Gửi thông tin công cụ', listingCopy: 'Gửi danh mục miễn phí hoặc trả phí để nền tảng xét duyệt. Chưa thực thi mã bên thứ ba hoặc xử lý thanh toán.',
      listingSlug: 'Đường dẫn ngắn duy nhất', listingSlugHint: 'Dùng chữ thường, số và dấu gạch nối; dài 2–63 ký tự.',
      listingName: 'Tên công cụ', listingSummary: 'Công cụ này làm gì?', listingCategory: 'Danh mục',
      categoryVoting: 'Bình chọn', categoryPlanning: 'Lập kế hoạch', categoryEngagement: 'Tương tác', categoryOther: 'Khác',
      listingPricing: 'Giá', listingPrice: 'Mức giá', listingCurrency: 'Mã tiền tệ', submitListing: 'Gửi công cụ để xét duyệt',
      toolSubmitted: 'Đã gửi thông tin công cụ để xét duyệt.', developerToolsTitle: 'Công cụ của bạn',
      listingPending: 'Đang chờ duyệt', listingPublished: 'Đã đăng trong danh mục; môi trường chạy hoặc thanh toán có thể chưa khả dụng.',
      listingRejected: 'Chưa được duyệt. Cập nhật thông tin và gửi lại bằng cùng đường dẫn ngắn.',
      listingValidation: 'Kiểm tra đường dẫn và giá. Công cụ trả phí cần mức giá dương và mã tiền tệ gồm ba chữ cái.',
      listingSlugUnavailable: 'Đường dẫn này đã được dùng. Hãy chọn một đường dẫn khác.',
      toolAdminTitle: 'Công cụ chờ xét duyệt', noToolApplications: 'Không có công cụ nào đang chờ xét duyệt.',
      toolReviewSaved: 'Đã lưu kết quả xét duyệt công cụ.',
      developerDeclined: 'Đơn trước chưa được duyệt. Bạn có thể cập nhật thông tin và nộp lại.',
      developerSuspended: 'Quyền nhà phát triển đang tạm dừng. Hãy liên hệ nhóm nền tảng.',
      developerSubmitted: 'Đã gửi đơn đăng ký nhà phát triển để xét duyệt.', developerAdminTitle: 'Đơn nhà phát triển cần duyệt',
      noDeveloperApplications: 'Không có đơn đăng ký nhà phát triển nào đang chờ duyệt.', approve: 'Duyệt', decline: 'Từ chối',
      reviewSaved: 'Đã lưu kết quả xét duyệt.', signedOutTitle: 'Đăng nhập để dùng chợ công cụ',
      signedOutCopy: 'Dùng tài khoản MeetUGo hiện có để đăng ký nhà phát triển, cài công cụ miễn phí hoặc bình chọn trong cộng đồng.',
      signIn: 'Mở tài khoản', signInRequired: 'Vui lòng đăng nhập để tiếp tục.', loadFailed: 'Không thể tải chợ công cụ.',
      actionFailed: 'Không thể hoàn tất thao tác. Hãy kiểm tra quyền rồi thử lại.',
      applicationExists: 'Tài khoản này đã có đơn đăng ký nhà phát triển.',
      roleScope: 'Quyền nhà phát triển không cấp quyền tổ chức hoặc quản trị viên.',
      voteEntry: 'Bình chọn', noVotingTool: 'Cộng đồng này chưa cài công cụ bình chọn.',
    },
  };

  const translations = (language) => copy[language] || copy.en;
  function fill(template, values = {}) {
    return Object.entries(values).reduce((message, [key, value]) => message.replaceAll(`{${key}}`, String(value)), template);
  }

  function normalizeOptions(text) {
    if (Array.isArray(text)) {
      const options = text.map((value) => String(value || '').trim()).filter(Boolean);
      if (options.length < 2 || options.length > MAX_OPTIONS) return null;
      const unique = new Set(options.map((value) => value.toLowerCase()));
      if (unique.size !== options.length || options.some((value) => value.length > 120)) return null;
      return options;
    }
    const options = String(text || '').split(/\r?\n/).map((value) => value.trim()).filter(Boolean);
    return normalizeOptions(options);
  }

  function normalizePoll(value) {
    if (!value || typeof value !== 'object' || !Array.isArray(value.options)) return null;
    const options = value.options.map((option) => ({
      id: String(option?.id || ''),
      label: String(option?.label || ''),
      position: Number(option?.position || 0),
      voteCount: Math.max(0, Number(option?.vote_count || 0) || 0),
    })).filter((option) => option.id && option.label);
    const viewerOptionIds = Array.isArray(value.viewer_option_ids)
      ? value.viewer_option_ids.map(String)
      : [];
    return {
      id: String(value.id || ''),
      planId: String(value.plan_id || ''),
      title: String(value.title || ''),
      description: String(value.description || ''),
      type: value.poll_type === 'people' ? 'people' : 'items',
      maxChoices: Math.max(1, Math.min(5, Number(value.max_choices || 1) || 1)),
      status: value.status === 'closed' ? 'closed' : 'open',
      closesAt: value.closes_at || '',
      totalVoters: Math.max(0, Number(value.total_voters || 0) || 0),
      resultsVisible: value.results_visible === true,
      viewerOptionIds,
      canManage: value.can_manage === true,
      options,
    };
  }

  function canInstall(tool, community, alreadyInstalled) {
    if (!tool || !community || community.status !== 'active' || !community.canManage) return false;
    if (alreadyInstalled || tool.status !== 'published' || tool.pricing_model !== 'free') return false;
    return tool.tool_kind === 'native_poll';
  }

  function percentage(voteCount, maxVoteCount) {
    if (!Number.isFinite(voteCount) || !Number.isFinite(maxVoteCount) || maxVoteCount <= 0) return 0;
    return Math.max(0, Math.min(100, Math.round((voteCount / maxVoteCount) * 100)));
  }

  function createController({ root, backend, getContext, onAccountRequired, onActivityChange, onOpenManagement }) {
    let workspace = { tools: [], developerProfile: null, developerApplications: [], installations: [], developerTools: [], toolApplications: [] };
    let selectedCommunityId = '';
    let selectedActivityId = '';
    let polls = [];
    let pollsLoading = false;
    let marketplaceLoading = false;
    let marketplaceError = false;
    let pollsError = false;
    let notice = null;
    let busyAction = '';
    let lastLoadedKey = '';
    let activeLoadKey = '';
    let workspaceLoadSequence = 0;
    let pollLoadSequence = 0;

    const context = () => getContext() || {};
    const langCopy = () => translations(context().language);
    const t = (key, values = {}) => fill(langCopy()[key] || copy.en[key] || key, values);
    const e = (value) => String(value ?? '').replace(/[&<>"']/g, (character) => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
    }[character]));
    const setNotice = (key, state = 'success') => { notice = { key, state }; };

    function managerCommunities() {
      return (context().managedCommunities || []).filter((community) => community?.cloud && community.status === 'active');
    }

    function visibleActivities() {
      const ctx = context();
      const communityById = new Map((ctx.communities || []).map((community) => [community.id, community]));
      return (ctx.events || []).filter((event) => {
        if (!event?.cloud || event.sample || event.personal || event.friendPlan || event.companionActivity) return false;
        const community = communityById.get(event.communityId);
        return community?.status === 'active' && (community.joined || community.canManage);
      });
    }

    function selectedCommunity() {
      return managerCommunities().find((community) => community.id === selectedCommunityId) || null;
    }

    function selectedActivity() {
      return visibleActivities().find((event) => event.id === selectedActivityId) || null;
    }

    function installedFor(communityId, toolId) {
      return workspace.installations.some((row) => row.community_id === communityId && row.tool_id === toolId);
    }

    function renderNotice() {
      return notice ? `<p class="tool-notice" data-state="${e(notice.state)}" role="status">${e(t(notice.key))}</p>` : '';
    }

    function renderMarketplaceCard(tool, community) {
      const ctx = context();
      const installed = Boolean(community && installedFor(community.id, tool.id));
      const hasManagerAccess = Boolean(community && community.canManage && community.status === 'active');
      const free = tool.pricing_model === 'free';
      const availableRuntime = tool.tool_kind === 'native_poll';
      const installAllowed = canInstall(tool, community, installed);
      const displayName = tool.slug === 'community-voting' ? t('toolName') : tool.name;
      const summary = tool.slug === 'community-voting' ? t('votingSummary') : tool.summary;
      const runtimeLabel = availableRuntime ? t('supportedTool') : t('futureRuntime');
      let action = '';
      if (installed) action = `<button class="button button-secondary tool-action" type="button" disabled>${e(t('installed'))}</button>`;
      else if (!hasManagerAccess) action = `<p class="tool-card-hint">${e(t('organizerRequired'))}</p>`;
      else if (!free) action = `<button class="button button-secondary tool-action" type="button" disabled>${e(t('paymentsUnavailable'))}</button>`;
      else if (!availableRuntime) action = `<p class="tool-card-hint">${e(t('futureRuntime'))}</p>`;
      else {
        const installing = busyAction === `install:${tool.id}`;
        action = `<button class="button button-primary tool-action" type="button" data-install-tool="${e(tool.id)}" ${installAllowed && !installing ? '' : 'disabled'}>${e(installing ? t('working') : t('installFree'))}</button>`;
      }
      const price = free ? t('free') : `${t('paid')} · ${e(tool.currency)} ${e(tool.price_amount)}`;
      return `<article class="marketplace-tool-card">
        <div class="marketplace-tool-card-top"><span class="tool-category-mark" aria-hidden="true">${tool.slug === 'community-voting' ? '◉' : '✳'}</span><span class="tool-price-badge ${free ? 'is-free' : 'is-paid'}">${e(price)}</span></div>
        <p class="tool-card-publisher">${e(t('byPublisher', { name: tool.publisher_name || 'MeetUGo' }))}</p>
        <h3>${e(displayName)}</h3><p class="tool-card-summary">${e(summary)}</p>
        <div class="tool-card-foot"><span>${e(tool.is_platform ? t('platformTool') : t('developer'))}</span><span>${e(runtimeLabel)}</span></div>
        ${action}
      </article>`;
    }

    function renderDeveloperSection(ctx) {
      const profile = workspace.developerProfile;
      let status = '';
      if (profile?.status === 'pending') status = `<p class="tool-developer-status is-pending" role="status">${e(t('developerPending'))}</p>`;
      else if (profile?.status === 'approved') status = `<p class="tool-developer-status is-approved" role="status">${e(t('developerApproved'))}</p>`;
      else if (profile?.status === 'declined') status = `<p class="tool-developer-status is-declined" role="status">${e(t('developerDeclined'))}</p>`;
      else if (profile?.status === 'suspended') status = `<p class="tool-developer-status is-declined" role="status">${e(t('developerSuspended'))}</p>`;
      const showForm = !profile || profile.status === 'declined';
      const displayName = profile?.status === 'declined' ? profile.display_name : (profile?.display_name || ctx.profile?.display_name || '');
      const developerTools = workspace.developerTools || [];
      const rejectedDraft = developerTools.find((tool) => tool.status === 'rejected');
      const listingStatus = (tool) => tool.status === 'published' ? t('listingPublished')
        : tool.status === 'pending_review' ? t('listingPending') : t('listingRejected');
      const listingCards = developerTools.length ? `<div class="developer-tool-list">${developerTools.map((tool) => `<article class="developer-tool-card">
        <div><h3>${e(tool.name)}</h3><p class="developer-tool-slug">${e(tool.slug)} · ${e(tool.pricing_model === 'paid' ? `${tool.currency} ${tool.price_amount}` : t('free'))}</p><p>${e(listingStatus(tool))}</p></div>
      </article>`).join('')}</div>` : '';
      const showListingForm = profile?.status === 'approved';
      const pricingModel = rejectedDraft?.pricing_model === 'paid' ? 'paid' : 'free';
      return `<section class="tool-panel developer-application-panel" aria-labelledby="developerAccountTitle">
        <div class="tool-section-heading"><div><p class="eyebrow eyebrow-muted">${e(t('developer'))}</p><h2 id="developerAccountTitle">${e(t('developer'))}</h2></div></div>
        <p class="tool-panel-copy">${e(t('developerCopy'))}</p>
        ${status}
        ${showForm ? `<form class="tool-developer-form" id="developerApplicationForm">
          <label class="field-label" for="developerDisplayName">${e(t('developerName'))}</label>
          <input class="field-control" id="developerDisplayName" name="displayName" minlength="2" maxlength="80" required value="${e(displayName)}">
          <label class="field-label" for="developerBio">${e(t('developerBio'))}</label>
          <textarea class="field-control field-textarea" id="developerBio" name="bio" maxlength="500" rows="3" placeholder="${e(t('developerBioPlaceholder'))}">${e(profile?.bio || '')}</textarea>
          <label class="field-label" for="developerWebsite">${e(t('developerWebsite'))}</label>
          <input class="field-control" id="developerWebsite" name="websiteUrl" type="url" maxlength="500" value="${e(profile?.website_url || '')}" placeholder="https://">
          <button class="button button-secondary" type="submit" ${busyAction === 'developer' ? 'disabled' : ''}>${e(busyAction === 'developer' ? t('working') : t('developerApply'))}</button>
        </form>` : ''}
        <p class="tool-scope-note">${e(t('roleScope'))}</p>
        ${showListingForm ? `<section class="developer-listing-section" aria-labelledby="developerListingTitle">
          <h3 id="developerListingTitle">${e(t('listingTitle'))}</h3><p class="tool-panel-copy">${e(t('listingCopy'))}</p>
          ${developerTools.length ? `<div class="developer-tool-submissions"><h4>${e(t('developerToolsTitle'))}</h4>${listingCards}</div>` : ''}
          <form class="tool-developer-form marketplace-listing-form" id="marketplaceListingForm">
            <label class="field-label" for="listingSlug">${e(t('listingSlug'))}</label>
            <input class="field-control" id="listingSlug" name="slug" minlength="2" maxlength="63" pattern="[a-z0-9][a-z0-9-]{1,62}" autocomplete="off" required value="${e(rejectedDraft?.slug || '')}">
            <p class="tool-card-hint">${e(t('listingSlugHint'))}</p>
            <label class="field-label" for="listingName">${e(t('listingName'))}</label>
            <input class="field-control" id="listingName" name="name" minlength="2" maxlength="100" required value="${e(rejectedDraft?.name || '')}">
            <label class="field-label" for="listingSummary">${e(t('listingSummary'))}</label>
            <textarea class="field-control field-textarea" id="listingSummary" name="summary" maxlength="500" rows="3">${e(rejectedDraft?.summary || '')}</textarea>
            <label class="field-label" for="listingCategory">${e(t('listingCategory'))}</label>
            <select class="field-control" id="listingCategory" name="category"><option value="voting" ${rejectedDraft?.category === 'voting' ? 'selected' : ''}>${e(t('categoryVoting'))}</option><option value="planning" ${rejectedDraft?.category === 'planning' ? 'selected' : ''}>${e(t('categoryPlanning'))}</option><option value="engagement" ${rejectedDraft?.category === 'engagement' ? 'selected' : ''}>${e(t('categoryEngagement'))}</option><option value="other" ${!rejectedDraft || rejectedDraft.category === 'other' ? 'selected' : ''}>${e(t('categoryOther'))}</option></select>
            <label class="field-label" for="listingPricingModel">${e(t('listingPricing'))}</label>
            <select class="field-control" id="listingPricingModel" name="pricingModel"><option value="free" ${pricingModel === 'free' ? 'selected' : ''}>${e(t('free'))}</option><option value="paid" ${pricingModel === 'paid' ? 'selected' : ''}>${e(t('paid'))}</option></select>
            <div class="field-row marketplace-price-fields" id="marketplacePaidPriceFields" ${pricingModel === 'paid' ? '' : 'hidden'}>
              <div><label class="field-label" for="listingPrice">${e(t('listingPrice'))}</label><input class="field-control" id="listingPrice" name="priceAmount" type="number" min="0.01" max="99999999.99" step="0.01" value="${e(rejectedDraft?.price_amount || '')}"></div>
              <div><label class="field-label" for="listingCurrency">${e(t('listingCurrency'))}</label><input class="field-control" id="listingCurrency" name="currency" maxlength="3" minlength="3" pattern="[A-Za-z]{3}" value="${e(rejectedDraft?.currency || 'USD')}"></div>
            </div>
            <button class="button button-secondary" type="submit" ${busyAction === 'submit-tool' ? 'disabled' : ''}>${e(busyAction === 'submit-tool' ? t('working') : t('submitListing'))}</button>
          </form>
        </section>` : ''}
      </section>`;
    }

    function renderAdminApplications(ctx) {
      if (ctx.profile?.role !== 'admin') return '';
      const applications = workspace.developerApplications || [];
      const cards = applications.length ? applications.map((application) => `<article class="developer-review-card">
        <div><h3>${e(application.display_name)}</h3><p>${e(application.bio || '')}</p>${application.website_url ? `<a href="${e(application.website_url)}" target="_blank" rel="noopener noreferrer">${e(application.website_url)}</a>` : ''}</div>
        <div class="developer-review-actions"><button class="button button-secondary" type="button" data-review-developer="approved" data-user-id="${e(application.user_id)}">${e(t('approve'))}</button><button class="button button-plain" type="button" data-review-developer="declined" data-user-id="${e(application.user_id)}">${e(t('decline'))}</button></div>
      </article>`).join('') : `<p class="tool-card-hint">${e(t('noDeveloperApplications'))}</p>`;
      return `<section class="tool-panel developer-review-panel" aria-labelledby="developerReviewTitle"><div class="tool-section-heading"><div><p class="eyebrow eyebrow-muted">${e(t('developer'))}</p><h2 id="developerReviewTitle">${e(t('developerAdminTitle'))}</h2></div></div><div class="developer-review-list">${cards}</div></section>`;
    }

    function renderAdminToolApplications(ctx) {
      if (ctx.profile?.role !== 'admin') return '';
      const applications = workspace.toolApplications || [];
      const cards = applications.length ? applications.map((tool) => `<article class="developer-review-card">
        <div><h3>${e(tool.name)}</h3><p>${e(tool.slug)} · ${e(tool.pricing_model === 'paid' ? `${tool.currency} ${tool.price_amount}` : t('free'))}</p><p>${e(tool.publisher_name || '')} · ${e(tool.summary || '')}</p></div>
        <div class="developer-review-actions"><button class="button button-secondary" type="button" data-review-tool="approved" data-tool-id="${e(tool.id)}" ${busyAction === `review-tool:${tool.id}` ? 'disabled' : ''}>${e(busyAction === `review-tool:${tool.id}` ? t('working') : t('approve'))}</button><button class="button button-plain" type="button" data-review-tool="rejected" data-tool-id="${e(tool.id)}" ${busyAction === `review-tool:${tool.id}` ? 'disabled' : ''}>${e(t('decline'))}</button></div>
      </article>`).join('') : `<p class="tool-card-hint">${e(t('noToolApplications'))}</p>`;
      return `<section class="tool-panel developer-review-panel" aria-labelledby="toolReviewTitle"><div class="tool-section-heading"><div><p class="eyebrow eyebrow-muted">${e(t('marketplace'))}</p><h2 id="toolReviewTitle">${e(t('toolAdminTitle'))}</h2></div></div><div class="developer-review-list">${cards}</div></section>`;
    }

    function renderPoll(poll) {
      const closed = poll.status === 'closed';
      const optionMax = Math.max(1, ...poll.options.map((option) => option.voteCount));
      const hasVoted = poll.viewerOptionIds.length > 0;
      const showResults = poll.resultsVisible || closed || hasVoted;
      const inputType = poll.maxChoices > 1 ? 'checkbox' : 'radio';
      const options = poll.options.map((option) => {
        const checked = poll.viewerOptionIds.includes(option.id);
        const bar = showResults ? `<span class="poll-result-count">${e(t('voteCount', { count: option.voteCount }))}</span><span class="poll-result-track" aria-hidden="true"><span style="width:${percentage(option.voteCount, optionMax)}%"></span></span>` : '';
        return `<label class="poll-option ${checked ? 'is-selected' : ''}"><input type="${inputType}" name="poll-${e(poll.id)}" value="${e(option.id)}" data-poll-choice="${e(poll.id)}" ${checked ? 'checked' : ''} ${closed ? 'disabled' : ''}><span class="poll-option-label">${e(option.label)}</span>${bar}</label>`;
      }).join('');
      const closeDate = poll.closesAt ? new Date(poll.closesAt).toLocaleString(context().language === 'zh' ? 'zh-TW' : context().language === 'vi' ? 'vi-VN' : 'en-US') : '';
      return `<article class="activity-poll-card ${closed ? 'is-closed' : ''}">
        <div class="activity-poll-top"><span class="poll-kind-badge">${e(poll.type === 'people' ? t('pollPeople') : t('pollItems'))}</span><span class="poll-status-badge ${closed ? 'is-closed' : ''}">${e(closed ? t('pollClosed') : t('pollOpen'))}</span></div>
        <h3>${e(poll.title)}</h3>${poll.description ? `<p class="tool-panel-copy">${e(poll.description)}</p>` : ''}
        ${closeDate ? `<p class="poll-deadline">${e(t('closesAt'))}: ${e(closeDate)}</p>` : ''}
        <p class="poll-choice-hint">${e(t('yourBallot'))} · ${e(poll.maxChoices === 1 ? t('oneChoice') : t('upToChoices', { count: poll.maxChoices }))}</p>
        <div class="poll-options">${options}</div>
        <p class="poll-privacy-note">${e(showResults ? t('resultsVisible') : t('resultsPrivate'))}</p>
        ${showResults ? `<p class="poll-voter-count">${e(t('voterCount', { count: poll.totalVoters }))}</p>` : ''}
        <div class="poll-actions">${closed ? '' : `<button class="button button-primary" type="button" data-submit-vote="${e(poll.id)}" ${busyAction === `vote:${poll.id}` ? 'disabled' : ''}>${e(busyAction === `vote:${poll.id}` ? t('working') : t('submitVote'))}</button>`}${poll.canManage && !closed ? `<button class="button button-plain" type="button" data-close-poll="${e(poll.id)}" ${busyAction === `close:${poll.id}` ? 'disabled' : ''}>${e(t('closePoll'))}</button>` : ''}</div>
      </article>`;
    }

    function renderCreatePoll(ctx, activity, communityInstalled) {
      if (!activity || !activity.canManage || !communityInstalled) return '';
      const localDateTime = new Date(Date.now() + 24 * 60 * 60 * 1000);
      localDateTime.setMinutes(localDateTime.getMinutes() - localDateTime.getTimezoneOffset());
      const defaultClose = localDateTime.toISOString().slice(0, 16);
      return `<details class="create-poll-details"><summary>${e(t('createPoll'))}</summary>
        <p class="tool-panel-copy">${e(t('createPollCopy'))}</p>
        <form class="tool-create-poll-form" id="createPollForm">
          <label class="field-label" for="pollTitle">${e(t('pollTitle'))}</label>
          <input class="field-control" id="pollTitle" name="title" minlength="2" maxlength="120" placeholder="${e(t('pollTitlePlaceholder'))}" required>
          <label class="field-label" for="pollDescription">${e(t('pollDescription'))}</label>
          <textarea class="field-control field-textarea" id="pollDescription" name="description" maxlength="500" rows="2"></textarea>
          <div class="field-row">
            <div><label class="field-label" for="pollType">${e(t('pollType'))}</label><select class="field-control" id="pollType" name="pollType"><option value="people">${e(t('people'))}</option><option value="items">${e(t('items'))}</option></select></div>
            <div><label class="field-label" for="pollMaxChoices">${e(t('maxChoices'))}</label><select class="field-control" id="pollMaxChoices" name="maxChoices"><option value="1">${e(t('oneChoice'))}</option><option value="2">${e(t('upToChoices', { count: 2 }))}</option><option value="3">${e(t('upToChoices', { count: 3 }))}</option><option value="4">${e(t('upToChoices', { count: 4 }))}</option><option value="5">${e(t('upToChoices', { count: 5 }))}</option></select></div>
          </div>
          <label class="field-label" for="pollOptions">${e(t('pollOptions'))}</label>
          <textarea class="field-control field-textarea" id="pollOptions" name="options" minlength="3" maxlength="2500" rows="5" placeholder="${e(t('pollOptionsPlaceholder'))}" required></textarea>
          <label class="field-label" for="pollClosesAt">${e(t('closesAt'))}</label>
          <input class="field-control" id="pollClosesAt" name="closesAt" type="datetime-local" value="${e(defaultClose)}">
          <button class="button button-primary" type="submit" ${busyAction === 'create-poll' ? 'disabled' : ''}>${e(busyAction === 'create-poll' ? t('working') : t('createPollButton'))}</button>
        </form>
      </details>`;
    }

    function renderPollArea(ctx, activity, community) {
      if (!activity) return `<div class="tool-empty-state"><p>${e(t('noActivities'))}</p></div>`;
      const installed = Boolean(workspace.tools.find((tool) => tool.slug === 'community-voting' && installedFor(community?.id, tool.id)));
      if (pollsLoading) return `<p class="tool-card-hint" role="status">${e(t('activityPolls'))}…</p>`;
      if (pollsError) return `<p class="tool-notice" data-state="error" role="status">${e(t('pollLoadFailed'))}</p>`;
      const emptyCopy = activity.canManage && !installed ? t('noVotingTool') : t('pollEmpty');
      const pollCards = polls.length ? polls.map(renderPoll).join('') : `<p class="tool-empty-state">${e(emptyCopy)}</p>`;
      return `<div class="tool-polls-content">${activity.canManage && !installed ? `<p class="tool-notice" data-state="info">${e(t('installFirst'))}</p>` : ''}${pollCards}${renderCreatePoll(ctx, activity, installed)}</div>`;
    }

    function render() {
      if (!root) return;
      const ctx = context();
      if (!ctx.userId) {
        root.innerHTML = `<section class="tool-store-page"><header class="tool-store-hero"><div><p class="eyebrow">${e(t('eyebrow'))}</p><h1 id="toolStorePageTitle">${e(t('signedOutTitle'))}</h1><p class="hero-description">${e(t('signedOutCopy'))}</p><button class="button button-primary" type="button" data-open-account>${e(t('signIn'))}</button></div></header></section>`;
        return;
      }
      const communities = managerCommunities();
      if (!communities.some((community) => community.id === selectedCommunityId)) selectedCommunityId = communities[0]?.id || '';
      const events = visibleActivities();
      const routeActivityId = String(ctx.selectedActivityId || '');
      if (routeActivityId && events.some((event) => event.id === routeActivityId)) selectedActivityId = routeActivityId;
      if (!events.some((event) => event.id === selectedActivityId)) selectedActivityId = events[0]?.id || '';
      const community = selectedCommunity();
      const activity = selectedActivity();
      const activityCommunity = (ctx.communities || []).find((item) => item.id === activity?.communityId) || null;
      const tools = workspace.tools || [];
      const marketplaceCards = tools.length
        ? tools.map((tool) => renderMarketplaceCard(tool, community)).join('')
        : `<p class="tool-empty-state">${e(t('noTools'))}</p>`;
      const communityOptions = communities.length
        ? `<select class="field-control" id="toolInstallCommunity" aria-label="${e(t('chooseCommunity'))}"><option value="">${e(t('chooseCommunityPlaceholder'))}</option>${communities.map((item) => `<option value="${e(item.id)}" ${item.id === selectedCommunityId ? 'selected' : ''}>${e(item.name || '')}</option>`).join('')}</select>`
        : `<select class="field-control" id="toolInstallCommunity" aria-label="${e(t('chooseCommunity'))}" disabled><option>${e(t('chooseCommunityPlaceholder'))}</option></select><p class="tool-card-hint">${e(t('noApprovedCommunity'))}</p><button class="button button-secondary" type="button" data-open-management>${e(t('openManagement'))}</button>`;
      const eventOptions = events.length
        ? `<select class="field-control" id="toolActivitySelect" aria-label="${e(t('chooseActivity'))}"><option value="">${e(t('chooseActivityPlaceholder'))}</option>${events.map((event) => {
          const eventCommunity = (ctx.communities || []).find((item) => item.id === event.communityId);
          return `<option value="${e(event.id)}" ${event.id === selectedActivityId ? 'selected' : ''}>${e(event.title || '')} · ${e(eventCommunity?.name || '')}</option>`;
        }).join('')}</select>`
        : `<select class="field-control" id="toolActivitySelect" aria-label="${e(t('chooseActivity'))}" disabled><option>${e(t('chooseActivityPlaceholder'))}</option></select><p class="tool-card-hint">${e(t('noActivities'))}</p>`;
      const pollTool = tools.find((tool) => tool.slug === 'community-voting');
      const selectedToolInstalled = Boolean(pollTool && community && installedFor(community.id, pollTool.id));
      const loadStatus = marketplaceError ? `<p class="tool-notice" data-state="error" role="status">${e(t('loadFailed'))}</p>`
        : marketplaceLoading ? `<p class="tool-notice" role="status">${e(t('marketplaceCopy'))}…</p>` : '';
      root.innerHTML = `<div class="tool-store-page">
        <header class="tool-store-hero"><div><p class="eyebrow"><span class="eyebrow-pulse"></span>${e(t('eyebrow'))}</p><h1 id="toolStorePageTitle">${e(t('title'))}</h1><p class="hero-description">${e(t('intro'))}</p></div><span class="tool-store-mark" aria-hidden="true">✳</span></header>
        ${renderNotice()}${loadStatus}
        <div class="tool-store-grid">
          <section class="tool-panel marketplace-panel" aria-labelledby="toolMarketplaceTitle">
            <div class="tool-section-heading"><div><p class="eyebrow eyebrow-muted">${e(t('marketplace'))}</p><h2 id="toolMarketplaceTitle">${e(t('marketplace'))}</h2></div><span class="tool-marketplace-count">${e(tools.length)}</span></div>
            <p class="tool-panel-copy">${e(t('marketplaceCopy'))}</p>
            <div class="tool-community-picker"><label class="field-label" for="toolInstallCommunity">${e(t('chooseCommunity'))}</label>${communityOptions}</div>
            <div class="marketplace-tool-grid">${marketplaceCards}</div>
            <p class="tool-paid-note">${e(t('paidNote'))}</p>
          </section>
          <section class="tool-panel activity-polls-panel" aria-labelledby="activityPollsTitle">
            <div class="tool-section-heading"><div><p class="eyebrow eyebrow-muted">${e(t('votingToolTitle'))}</p><h2 id="activityPollsTitle">${e(t('activityPolls'))}</h2></div></div>
            <p class="tool-panel-copy">${e(t('activityPollsCopy'))}</p>
            <div class="tool-activity-picker"><label class="field-label" for="toolActivitySelect">${e(t('chooseActivity'))}</label>${eventOptions}</div>
            ${pollsError ? `<p class="tool-notice" data-state="error" role="status">${e(t('pollLoadFailed'))}</p>` : ''}
            ${pollsLoading ? `<p class="tool-card-hint" role="status">${e(t('activityPolls'))}…</p>` : renderPollArea(ctx, activity, activityCommunity)}
          </section>
        </div>
        ${renderDeveloperSection(ctx)}
        ${renderAdminApplications(ctx)}
        ${renderAdminToolApplications(ctx)}
      </div>`;
    }

    function friendlyError(error) {
      const message = `${error?.code || ''} ${error?.message || error || ''}`.toLowerCase();
      if (/already exists|already applied|already exists for this account/.test(message)) return 'applicationExists';
      if (/slug is unavailable/.test(message)) return 'listingSlugUnavailable';
      if (/paid tool|checkout/.test(message)) return 'paymentsUnavailable';
      if (/poll is closed|closed/.test(message)) return 'noLongerOpen';
      return 'actionFailed';
    }

    async function loadPolls(planId = selectedActivityId) {
      const sequence = ++pollLoadSequence;
      const ctx = context();
      const requestedPlanId = String(planId || '');
      const isAllowed = visibleActivities().some((event) => event.id === requestedPlanId);
      selectedActivityId = isAllowed ? requestedPlanId : '';
      polls = [];
      pollsError = false;
      onActivityChange?.(selectedActivityId);
      if (!ctx.userId || !selectedActivityId) {
        pollsLoading = false;
        render();
        return;
      }
      pollsLoading = true;
      render();
      try {
        const result = await backend.getActivityPolls(selectedActivityId);
        if (sequence !== pollLoadSequence || selectedActivityId !== requestedPlanId) return;
        polls = (Array.isArray(result) ? result : []).map(normalizePoll).filter(Boolean);
      } catch (error) {
        if (sequence !== pollLoadSequence) return;
        console.warn('Activity polls could not be loaded.', error);
        pollsError = true;
      } finally {
        if (sequence === pollLoadSequence) {
          pollsLoading = false;
          render();
        }
      }
    }

    async function load({ force = false } = {}) {
      const ctx = context();
      if (!ctx.userId) {
        workspaceLoadSequence += 1;
        activeLoadKey = '';
        lastLoadedKey = '';
        pollLoadSequence += 1;
        selectedActivityId = '';
        polls = [];
        pollsLoading = false;
        pollsError = false;
        marketplaceLoading = false;
        workspace = { tools: [], developerProfile: null, developerApplications: [], installations: [], developerTools: [], toolApplications: [] };
        marketplaceError = false;
        render();
        return;
      }
      const communityIds = managerCommunities().map((community) => community.id);
      const key = `${ctx.userId}:${communityIds.slice().sort().join(',')}`;
      if ((marketplaceLoading && key === activeLoadKey) || (!force && key === lastLoadedKey)) {
        render();
        return;
      }
      const sequence = ++workspaceLoadSequence;
      activeLoadKey = key;
      marketplaceLoading = true;
      marketplaceError = false;
      render();
      try {
        const result = await backend.loadToolMarketplace(ctx.userId, communityIds);
        if (sequence !== workspaceLoadSequence) return;
        workspace = result;
        lastLoadedKey = key;
        if (!managerCommunities().some((community) => community.id === selectedCommunityId)) selectedCommunityId = managerCommunities()[0]?.id || '';
        marketplaceError = false;
      } catch (error) {
        if (sequence !== workspaceLoadSequence) return;
        console.warn('Tool marketplace workspace could not be loaded.', error);
        marketplaceError = true;
      } finally {
        if (sequence === workspaceLoadSequence) {
          marketplaceLoading = false;
          activeLoadKey = '';
          render();
        }
      }
      if (sequence !== workspaceLoadSequence) return;
      const selected = context().selectedActivityId || selectedActivityId;
      if (selected && visibleActivities().some((event) => event.id === selected)) await loadPolls(selected);
    }

    async function handleInstall(toolId) {
      if (!context().userId) return onAccountRequired?.();
      const community = selectedCommunity();
      const tool = workspace.tools.find((item) => item.id === toolId);
      if (!canInstall(tool, community, installedFor(community?.id, toolId))) return;
      busyAction = `install:${toolId}`;
      render();
      try {
        await backend.installMarketplaceTool(toolId, community.id);
        setNotice('installed');
        await load({ force: true });
      } catch (error) {
        console.warn('Marketplace tool installation failed.', error);
        setNotice(friendlyError(error), 'error');
      } finally {
        busyAction = '';
        render();
      }
    }

    async function handleVote(pollId) {
      if (!context().userId) return onAccountRequired?.();
      const poll = polls.find((item) => item.id === pollId);
      if (!poll || poll.status !== 'open') return;
      const selected = [...root.querySelectorAll('[data-poll-choice]:checked')]
        .filter((input) => input.dataset.pollChoice === pollId)
        .map((input) => input.value);
      if (selected.length < 1 || selected.length > poll.maxChoices) {
        setNotice('pollValidation', 'error');
        render();
        return;
      }
      busyAction = `vote:${pollId}`;
      const voteButton = [...root.querySelectorAll('[data-submit-vote]')]
        .find((button) => button.dataset.submitVote === pollId);
      if (voteButton) {
        voteButton.disabled = true;
        voteButton.textContent = t('working');
      }
      try {
        await backend.submitActivityVote(pollId, selected);
        setNotice('voteSaved');
        await loadPolls(selectedActivityId);
      } catch (error) {
        console.warn('Activity vote could not be saved.', error);
        setNotice(friendlyError(error), 'error');
        await loadPolls(selectedActivityId);
      } finally {
        busyAction = '';
        render();
      }
    }

    async function handleCreatePoll(form) {
      if (!context().userId) return onAccountRequired?.();
      const activity = selectedActivity();
      if (!activity?.canManage) return;
      const formData = new FormData(form);
      const options = normalizeOptions(formData.get('options'));
      const maxChoices = Number(formData.get('maxChoices') || 1);
      const title = String(formData.get('title') || '').trim();
      const description = String(formData.get('description') || '').trim();
      const closeAtText = String(formData.get('closesAt') || '').trim();
      let closesAt = null;
      if (closeAtText) {
        const closeDate = new Date(closeAtText);
        if (Number.isNaN(closeDate.getTime()) || closeDate.getTime() <= Date.now()) {
          setNotice('pollCloseFuture', 'error');
          render();
          return;
        }
        closesAt = closeDate.toISOString();
      }
      if (title.length < 2 || title.length > 120 || !options || !Number.isInteger(maxChoices)
        || maxChoices < 1 || maxChoices > 5 || maxChoices > options.length || description.length > 500) {
        setNotice('pollValidation', 'error');
        render();
        return;
      }
      busyAction = 'create-poll';
      render();
      try {
        await backend.createActivityPoll({
          planId: activity.id,
          title,
          description,
          pollType: formData.get('pollType') === 'people' ? 'people' : 'items',
          maxChoices,
          closesAt,
          options: options.map((label) => ({ label })),
        });
        setNotice('pollCreated');
        await loadPolls(activity.id);
      } catch (error) {
        console.warn('Activity poll could not be created.', error);
        setNotice(friendlyError(error), 'error');
      } finally {
        busyAction = '';
        render();
      }
    }

    async function handleSubmitListing(form) {
      if (!context().userId) return onAccountRequired?.();
      if (workspace.developerProfile?.status !== 'approved') return;
      const formData = new FormData(form);
      const slug = String(formData.get('slug') || '').trim().toLowerCase();
      const name = String(formData.get('name') || '').trim();
      const summary = String(formData.get('summary') || '').trim();
      const category = String(formData.get('category') || '');
      const pricingModel = String(formData.get('pricingModel') || 'free');
      const priceText = String(formData.get('priceAmount') || '').trim();
      const priceAmount = pricingModel === 'paid' ? Number(priceText) : 0;
      const currency = String(formData.get('currency') || 'USD').trim().toUpperCase();
      const slugInput = form.querySelector('[name="slug"]');
      const priceInput = form.querySelector('[name="priceAmount"]');
      const currencyInput = form.querySelector('[name="currency"]');
      const slugValid = /^[a-z0-9][a-z0-9-]{1,62}$/.test(slug);
      const priceValid = pricingModel === 'free'
        || (pricingModel === 'paid' && Number.isFinite(priceAmount) && priceAmount > 0
          && priceAmount < 100000000 && /^[A-Z]{3}$/.test(currency));
      if (!slugValid) {
        slugInput.setCustomValidity(t('listingValidation'));
        form.reportValidity();
        slugInput.setCustomValidity('');
        return;
      }
      if (!priceValid) {
        const invalidInput = Number.isFinite(priceAmount) && priceAmount > 0 && priceAmount < 100000000
          ? currencyInput : priceInput;
        invalidInput.setCustomValidity(t('listingValidation'));
        form.reportValidity();
        invalidInput.setCustomValidity('');
        return;
      }
      slugInput.value = slug;
      if (!name || name.length < 2 || name.length > 100 || summary.length > 500
        || !['voting', 'planning', 'engagement', 'other'].includes(category)) return;
      busyAction = 'submit-tool';
      render();
      try {
        await backend.submitMarketplaceTool({ slug, name, summary, category, pricingModel, priceAmount, currency });
        setNotice('toolSubmitted');
        await load({ force: true });
      } catch (error) {
        console.warn('Marketplace listing could not be submitted.', error);
        setNotice(friendlyError(error), 'error');
      } finally {
        busyAction = '';
        render();
      }
    }

    async function handleReviewTool(toolId, decision) {
      if (context().profile?.role !== 'admin' || !toolId || !['approved', 'rejected'].includes(decision)) return;
      busyAction = `review-tool:${toolId}`;
      render();
      try {
        await backend.reviewMarketplaceTool(toolId, decision);
        setNotice('toolReviewSaved');
        await load({ force: true });
      } catch (error) {
        console.warn('Marketplace listing review failed.', error);
        setNotice(friendlyError(error), 'error');
      } finally {
        busyAction = '';
        render();
      }
    }

    async function handleApply(form) {
      if (!context().userId) return onAccountRequired?.();
      const formData = new FormData(form);
      const displayName = String(formData.get('displayName') || '').trim();
      const bio = String(formData.get('bio') || '').trim();
      const websiteUrl = String(formData.get('websiteUrl') || '').trim();
      if (displayName.length < 2 || displayName.length > 80 || bio.length > 500) return;
      if (websiteUrl) {
        try {
          const url = new URL(websiteUrl);
          if (!['http:', 'https:'].includes(url.protocol) || url.username || url.password) {
            form.querySelector('[name="websiteUrl"]').setCustomValidity('Enter a valid http or https URL.');
            form.reportValidity();
            form.querySelector('[name="websiteUrl"]').setCustomValidity('');
            return;
          }
        } catch (_) {
          form.querySelector('[name="websiteUrl"]').setCustomValidity('Enter a valid http or https URL.');
          form.reportValidity();
          form.querySelector('[name="websiteUrl"]').setCustomValidity('');
          return;
        }
      }
      busyAction = 'developer';
      render();
      try {
        await backend.applyForDeveloperAccount({ displayName, bio, websiteUrl });
        setNotice('developerSubmitted');
        await load({ force: true });
      } catch (error) {
        console.warn('Developer application could not be submitted.', error);
        setNotice(friendlyError(error), 'error');
      } finally {
        busyAction = '';
        render();
      }
    }

    async function handleReview(userId, decision) {
      if (context().profile?.role !== 'admin' || !userId || !['approved', 'declined'].includes(decision)) return;
      busyAction = `review:${userId}`;
      render();
      try {
        await backend.reviewDeveloperApplication(userId, decision);
        setNotice('reviewSaved');
        await load({ force: true });
      } catch (error) {
        console.warn('Developer application review failed.', error);
        setNotice(friendlyError(error), 'error');
      } finally {
        busyAction = '';
        render();
      }
    }

    async function handleClosePoll(pollId) {
      const poll = polls.find((item) => item.id === pollId);
      if (!poll?.canManage || poll.status !== 'open' || !window.confirm(t('closeConfirm'))) return;
      busyAction = `close:${pollId}`;
      render();
      try {
        await backend.closeActivityPoll(pollId);
        setNotice('noLongerOpen');
        await loadPolls(selectedActivityId);
      } catch (error) {
        console.warn('Activity poll could not be closed.', error);
        setNotice(friendlyError(error), 'error');
      } finally {
        busyAction = '';
        render();
      }
    }

    root?.addEventListener('click', (event) => {
      const installButton = event.target.closest('[data-install-tool]');
      if (installButton) return void handleInstall(installButton.dataset.installTool);
      const voteButton = event.target.closest('[data-submit-vote]');
      if (voteButton) return void handleVote(voteButton.dataset.submitVote);
      const reviewButton = event.target.closest('[data-review-developer]');
      if (reviewButton) return void handleReview(reviewButton.dataset.userId, reviewButton.dataset.reviewDeveloper);
      const reviewToolButton = event.target.closest('[data-review-tool]');
      if (reviewToolButton) return void handleReviewTool(reviewToolButton.dataset.toolId, reviewToolButton.dataset.reviewTool);
      const closeButton = event.target.closest('[data-close-poll]');
      if (closeButton) return void handleClosePoll(closeButton.dataset.closePoll);
      if (event.target.closest('[data-open-account]')) onAccountRequired?.();
      if (event.target.closest('[data-open-management]')) onOpenManagement?.();
    });

    root?.addEventListener('change', (event) => {
      if (event.target.id === 'toolInstallCommunity') {
        selectedCommunityId = event.target.value;
        render();
      }
      if (event.target.id === 'toolActivitySelect') void loadPolls(event.target.value);
      if (event.target.id === 'listingPricingModel') {
        const paidFields = root.querySelector('#marketplacePaidPriceFields');
        if (paidFields) paidFields.hidden = event.target.value !== 'paid';
      }
    });

    root?.addEventListener('submit', (event) => {
      if (event.target.id === 'createPollForm') {
        event.preventDefault();
        void handleCreatePoll(event.target);
      }
      if (event.target.id === 'developerApplicationForm') {
        event.preventDefault();
        void handleApply(event.target);
      }
      if (event.target.id === 'marketplaceListingForm') {
        event.preventDefault();
        void handleSubmitListing(event.target);
      }
    });

    return Object.freeze({
      render,
      load,
      setActivity(activityId) {
        selectedActivityId = String(activityId || '');
        onActivityChange?.(selectedActivityId);
        if (selectedActivityId) void loadPolls(selectedActivityId);
        else {
          polls = [];
          pollsError = false;
          render();
        }
      },
      t,
    });
  }

  const api = Object.freeze({ createController, normalizeOptions, normalizePoll, canInstall, percentage });
  if (typeof window !== 'undefined') window.MeetUGoOrganizerTools = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})();
