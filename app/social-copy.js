(() => {
  const copy = {
    en: {
      navFriends: 'Friends', home: 'MeetUGo', backToPlans: 'Back to plans', languageLabel: 'Language',
      friendsTitle: 'Friends & meetups', friendsIntro: 'Connect in person with QR friend requests. Review incoming requests before anyone is added, choose who can see your private plans, and confirm event meetups together.',
      qrTitle: 'Your add-friend QR', qrCopy: 'Show this code to people you want to connect with. They can request to add you, and you approve the request before you become friends.',
      copyFriendLink: 'Copy QR link', friendLinkCopied: 'Friend link copied.',
      friendAuthTitle: 'Sign in to manage friends', friendAuthCopy: 'Your friend list and QR code are private to your account.', signInToFriends: 'Sign in or create an account',
      scanTitle: 'Scan a friend’s QR', scanCopy: 'Scanning sends a friend request. You can approve or decline requests sent to you. If the other person has no account, they can leave a private sign-up request first.',
      startCamera: 'Start camera', stopCamera: 'Stop camera', scanFile: 'Scan a QR image', pasteLink: 'Paste a QR link or code', openConnect: 'Continue', cameraUnavailable: 'Camera scanning is unavailable here. Use the image picker or paste the QR link.',
      friendsListTitle: 'Your friends', friendsEmpty: 'No approved friends yet. Scan someone’s QR code to send a request; they must approve it first.',
      friendRequestsTitle: 'Friend requests', incomingFriendRequestsTitle: 'Received', outgoingFriendRequestsTitle: 'Sent', noIncomingFriendRequests: 'No one is waiting for your approval.', noOutgoingFriendRequests: 'You have no pending requests.', friendRequestWaiting: 'Waiting for them to approve', friendRequestReceivedAt: 'Sent {date}', approveFriendRequest: 'Approve', declineFriendRequest: 'Decline', friendRequestAccepted: 'Friend request approved.', friendRequestDeclined: 'Friend request declined.',
      contactsTitle: 'Guest sign-up requests', noContacts: 'Guest requests you receive will appear here. Email addresses are never shown in this list.',
      guestPending: 'Waiting for sign-up', guestClaimed: 'Joined MeetUGo', removeContact: 'Remove',
      encountersTitle: 'Event meetups', noEncounters: 'Confirmed and pending meetups will appear here after someone scans your QR at an event.',
      meetingWith: 'With {name}', eventLabel: 'Event', statusPending: 'Needs your confirmation', statusWaitingOwner: 'Waiting for the QR owner to confirm', statusConfirmed: 'Confirmed by both people', statusDeclined: 'Not confirmed', confirm: 'Confirm meetup', decline: 'Decline',
      guestTitle: 'No account yet?', guestCopy: 'Add your name and email. We’ll save your request privately for {name} and send a secure link to finish creating your account. Your email is not shown to them.',
      guestName: 'Your name', email: 'Email address', guestConsent: 'I agree that MeetUGo may store my name and email for this friend request and send me an account sign-up link.',
      sendInvite: 'Save request & send sign-up link', guestSaved: 'Your request was saved privately.', inviteSent: 'A secure sign-up link was sent to your email.', inviteRecent: 'Your request is saved. A sign-up link was sent recently; check your inbox or spam folder.', inviteError: 'Your request was saved, but we could not send the sign-up link. Try again later or ask your friend to resend it.',
      accountRequired: 'Sign in to send this person a friend request. They must approve it before you become friends. You can also leave a private sign-up request below.', friendAdded: 'Friend request sent to {name}; they must approve it before you become friends.', meetingRecorded: 'Your meetup request is waiting for {name} to confirm.', friendRequestApprovalNotice: 'Sending a request will not add this person yet. They need to approve it first.', friendRequestSent: 'Friend request sent to {name}. You will become friends after they approve it.', friendRequestReceived: '{name} has already sent you a friend request. Review it in Friends.', friendAlready: 'You are already friends with {name}.', meetingWithPendingFriendRequest: 'Friend and meetup requests were sent to {name}. They must approve the connection and separately confirm the meetup.', meetingWhileRequestReceived: '{name} has already requested to connect. Review it in Friends; your meetup request is waiting for them to confirm.',
      chooseEvent: 'Choose an event', noKnownEvent: 'No eligible event is within the meetup window. You can still send a friend request.', meetupPrompt: 'If you plan to meet at one of this person’s eligible events, select it and confirm below. MeetUGo does not use GPS.', confirmMeetupConsent: 'I confirm that we plan to meet at this event. The other person must confirm too before it is recorded.',
      connectFriend: 'Send friend request', qrNotFound: 'This friend QR code is invalid or no longer active.', friendError: 'We could not complete this friend request. Please try again.',
      shareHeading: 'A public MeetUGo plan', shareIntro: 'This standalone plan page is viewable without signing in. Personal and friends-only plans are never shared here.',
      shareLoading: 'Loading plan…', shareInvalidTitle: 'Plan unavailable', shareInvalid: 'This link is invalid or the plan is no longer public.',
      eventWhen: 'When', eventWhere: 'Where', eventType: 'Plan type', communityActivity: 'Community activity', companionActivity: 'Find companions', publicCommunity: 'Community', noLocation: 'Location to be confirmed', mapLink: 'Open location map', shareNoLogin: 'No account is needed to view this public plan.',
      shareJoinCta: 'I’m interested', shareJoinNotice: 'Save “Interested, not confirmed” to your MeetUGo account. This is not event registration or a ticket. New responses keep profile sharing off by default; existing choices are preserved.', shareCommunityJoinNotice: 'This is a public community activity. Continuing also joins that community and saves “Interested, not confirmed.” This is not event registration or a ticket. New responses keep profile sharing off by default; existing choices are preserved.',
      dateTbd: 'Date unavailable', inviteesLoading: 'Loading your friends…', noFriendsForPlan: 'Add friends first before creating a friends-only plan.', selectFriends: 'Select at least one friend.', friendPlanOptionTitle: 'Friends-only plan', friendPlanOptionCopy: 'Only friends you select can view and RSVP. No public activity or share link.', friendInviteLabel: 'Choose friends who can view this plan', friendInviteHint: 'Only people you have added as friends can be selected. You can invite up to 50 friends.',
      privateFriendPlan: 'Friends-only', notYourPlan: 'Only the plan owner can edit this friends-only plan.',
      locationSearchLabel: 'Find a place or choose a map pin', locationSearchPlaceholder: 'Search a place or address', locationSearchButton: 'Search', locationMapHint: 'Search a place, choose a result, or tap the map to drop a pin. You can pan and zoom the map.', locationMapLabel: 'Map location picker', mapZoomIn: 'Zoom in', mapZoomOut: 'Zoom out', locationMapPrivacy: 'Map tiles and place searches are provided by OpenStreetMap contributors. Avoid searching for sensitive private locations.',
      sharePlan: 'Share public page', shareCopied: 'Public plan link copied.', shareCopyFailed: 'Could not copy the link. Open the share page and copy its address.',
      planMeetupUnknown: 'Event details are no longer publicly available.', guestRemoveConfirm: 'Remove this guest sign-up request?',
    },
    zh: {
      navFriends: '好友', home: 'MeetUGo', backToPlans: '返回行程', languageLabel: '語言',
      friendsTitle: '好友與活動見面', friendsIntro: '用 QR Code 現場送出好友邀請；對方通過審核後才會成為好友。你也可以選擇私人行程的可見對象，並一起確認活動見面紀錄。',
      qrTitle: '我的加好友 QR Code', qrCopy: '將此碼出示給想認識的人，對方可以送出好友邀請；你審核通過後，雙方才會成為好友。',
      copyFriendLink: '複製加好友連結', friendLinkCopied: '已複製加好友連結。',
      friendAuthTitle: '登入以管理好友', friendAuthCopy: '好友名單與 QR Code 僅供你的帳號使用。', signInToFriends: '登入或建立帳號',
      scanTitle: '掃描好友 QR Code', scanCopy: '掃描後會送出好友邀請；收到的邀請可由你審核通過或拒絕。若對方尚未有帳號，可先留下私密註冊邀請。',
      startCamera: '開啟相機', stopCamera: '關閉相機', scanFile: '掃描 QR 圖片', pasteLink: '貼上 QR 連結或代碼', openConnect: '繼續', cameraUnavailable: '目前無法使用相機掃描，請選擇 QR 圖片或貼上連結。',
      friendsListTitle: '我的好友', friendsEmpty: '目前還沒有已通過的好友。掃描對方 QR Code 送出邀請；對方審核後才會成為好友。',
      friendRequestsTitle: '好友邀請', incomingFriendRequestsTitle: '收到的邀請', outgoingFriendRequestsTitle: '送出的邀請', noIncomingFriendRequests: '目前沒有待你審核的邀請。', noOutgoingFriendRequests: '目前沒有等待回覆的邀請。', friendRequestWaiting: '等待對方審核', friendRequestReceivedAt: '送出時間：{date}', approveFriendRequest: '通過', declineFriendRequest: '拒絕', friendRequestAccepted: '已通過好友邀請。', friendRequestDeclined: '已拒絕好友邀請。',
      contactsTitle: '訪客註冊邀請', noContacts: '收到的訪客邀請會顯示在此。此清單不會顯示電子郵件。',
      guestPending: '等待註冊', guestClaimed: '已加入 MeetUGo', removeContact: '移除',
      encountersTitle: '活動見面紀錄', noEncounters: '有人在活動中掃描你的 QR Code 後，待確認與已確認的紀錄會顯示在此。',
      meetingWith: '與 {name}', eventLabel: '活動', statusPending: '等待你確認', statusWaitingOwner: '等待 QR Code 擁有者確認', statusConfirmed: '雙方已確認', statusDeclined: '未確認', confirm: '確認見面', decline: '不確認',
      guestTitle: '還沒有帳號？', guestCopy: '輸入姓名與電子郵件。我們會私下為 {name} 記錄邀請並寄送安全的註冊連結；對方看不到你的電子郵件。',
      guestName: '你的姓名', email: '電子郵件地址', guestConsent: '我同意 MeetUGo 為此好友邀請儲存我的姓名與電子郵件，並寄送帳號註冊連結。',
      sendInvite: '儲存邀請並寄註冊連結', guestSaved: '已私下儲存你的邀請。', inviteSent: '已寄送安全的註冊連結，請查看電子郵件。', inviteRecent: '邀請已儲存，近期已寄過註冊連結，請查看收件匣或垃圾郵件。', inviteError: '邀請已儲存，但註冊連結寄送失敗。請稍後再試，或請好友重新寄送。',
      accountRequired: '登入後可送出好友邀請；對方審核通過後才會成為好友。也可以先在下方留下私密註冊邀請。', friendAdded: '已向 {name} 送出好友邀請；對方通過後才會成為好友。', meetingRecorded: '見面邀請已送出，等待 {name} 確認。', friendRequestApprovalNotice: '送出邀請後不會立即成為好友；對方必須先審核通過。', friendRequestSent: '已向 {name} 送出好友邀請，對方通過後你們才會成為好友。', friendRequestReceived: '{name} 已向你送出好友邀請，請到「好友」頁面審核。', friendAlready: '你和 {name} 已經是好友。', meetingWithPendingFriendRequest: '已向 {name} 送出好友及見面邀請；對方須分別通過好友邀請並確認見面。', meetingWhileRequestReceived: '{name} 已向你送出好友邀請，請到「好友」頁面審核；見面邀請也正等待對方確認。',
      chooseEvent: '選擇活動', noKnownEvent: '目前沒有符合見面時段的活動，仍可送出好友邀請。', meetupPrompt: '若要記錄你們在對方符合條件的活動見面，請選擇活動並勾選確認。MeetUGo 不使用 GPS。', confirmMeetupConsent: '我確認我們預計在此活動見面；另一方也必須確認後才會完成紀錄。',
      connectFriend: '送出好友邀請', qrNotFound: '此好友 QR Code 無效或已停用。', friendError: '無法完成好友邀請，請稍後再試。',
      shareHeading: 'MeetUGo 公開行程', shareIntro: '此獨立行程頁免登入即可查看；個人行程與好友限定行程不會在此分享。',
      shareLoading: '載入行程中…', shareInvalidTitle: '無法查看此行程', shareInvalid: '連結無效，或此行程已不再公開。',
      eventWhen: '時間', eventWhere: '地點', eventType: '行程類型', communityActivity: '社群活動', companionActivity: '找同行', publicCommunity: '社群', noLocation: '地點待確認', mapLink: '在地圖上查看', shareNoLogin: '查看此公開行程不需要帳號。', shareJoinCta: '我有興趣', shareJoinNotice: '此回應會以「有興趣，尚未確認出席」儲存至你的 MeetUGo 帳號；這不是活動報名或購票。新回應的個人資料分享預設關閉，既有選擇則會保留。', shareCommunityJoinNotice: '這是公開社群活動。繼續操作也會加入該社群，並儲存「有興趣，尚未確認出席」；這不是活動報名或購票。新回應的個人資料分享預設關閉，既有選擇則會保留。',
      dateTbd: '無法取得日期', inviteesLoading: '正在載入好友…', noFriendsForPlan: '請先新增好友，再建立好友限定行程。', selectFriends: '至少選擇一位好友。', friendPlanOptionTitle: '好友限定行程', friendPlanOptionCopy: '只有你挑選的好友能查看與回覆，不會公開或提供分享連結。', friendInviteLabel: '選擇可查看此行程的好友', friendInviteHint: '只能選擇已加為好友的人，最多 50 位。',
      privateFriendPlan: '好友限定', notYourPlan: '只有建立者可以編輯此好友限定行程。',
      locationSearchLabel: '搜尋地點或在地圖上選點', locationSearchPlaceholder: '搜尋地點或地址', locationSearchButton: '搜尋', locationMapHint: '搜尋地點、選擇結果，或點擊地圖放置標記；可拖曳與縮放地圖。', locationMapLabel: '地圖地點選擇器', mapZoomIn: '放大地圖', mapZoomOut: '縮小地圖', locationMapPrivacy: '地圖圖磚與地點搜尋由 OpenStreetMap 社群提供。請勿搜尋敏感私人地點。',
      sharePlan: '分享公開頁', shareCopied: '已複製公開行程連結。', shareCopyFailed: '無法複製連結，請開啟分享頁後複製網址。',
      planMeetupUnknown: '此活動詳細資料已不再公開。', guestRemoveConfirm: '要移除此訪客註冊邀請嗎？',
    },
    vi: {
      navFriends: 'Bạn bè', home: 'MeetUGo', backToPlans: 'Quay lại kế hoạch', languageLabel: 'Ngôn ngữ',
      friendsTitle: 'Bạn bè và buổi gặp', friendsIntro: 'Gửi lời mời kết bạn trực tiếp bằng QR; người nhận cần duyệt trước khi hai bên trở thành bạn bè. Chọn người xem kế hoạch riêng tư và cùng xác nhận cuộc gặp tại sự kiện.',
      qrTitle: 'Mã QR kết bạn của bạn', qrCopy: 'Chia sẻ mã này với người bạn muốn kết nối. Họ có thể gửi lời mời; bạn cần duyệt trước khi hai bên trở thành bạn bè.',
      copyFriendLink: 'Sao chép liên kết QR', friendLinkCopied: 'Đã sao chép liên kết kết bạn.',
      friendAuthTitle: 'Đăng nhập để quản lý bạn bè', friendAuthCopy: 'Danh sách bạn bè và mã QR chỉ dành cho tài khoản của bạn.', signInToFriends: 'Đăng nhập hoặc tạo tài khoản',
      scanTitle: 'Quét mã QR của bạn bè', scanCopy: 'Quét mã sẽ gửi lời mời kết bạn. Bạn có thể duyệt hoặc từ chối lời mời gửi đến mình. Người chưa có tài khoản có thể gửi yêu cầu đăng ký riêng tư trước.',
      startCamera: 'Mở camera', stopCamera: 'Tắt camera', scanFile: 'Quét ảnh QR', pasteLink: 'Dán liên kết hoặc mã QR', openConnect: 'Tiếp tục', cameraUnavailable: 'Không thể quét bằng camera tại đây. Hãy chọn ảnh hoặc dán liên kết QR.',
      friendsListTitle: 'Bạn bè của bạn', friendsEmpty: 'Chưa có bạn bè đã được duyệt. Quét mã QR để gửi lời mời; người nhận cần duyệt trước.',
      friendRequestsTitle: 'Lời mời kết bạn', incomingFriendRequestsTitle: 'Đã nhận', outgoingFriendRequestsTitle: 'Đã gửi', noIncomingFriendRequests: 'Không có lời mời nào đang chờ bạn duyệt.', noOutgoingFriendRequests: 'Bạn không có lời mời nào đang chờ phản hồi.', friendRequestWaiting: 'Đang chờ họ duyệt', friendRequestReceivedAt: 'Đã gửi {date}', approveFriendRequest: 'Duyệt', declineFriendRequest: 'Từ chối', friendRequestAccepted: 'Đã duyệt lời mời kết bạn.', friendRequestDeclined: 'Đã từ chối lời mời kết bạn.',
      contactsTitle: 'Lời mời đăng ký của khách', noContacts: 'Yêu cầu đăng ký của khách sẽ hiển thị ở đây. Email không xuất hiện trong danh sách này.',
      guestPending: 'Đang chờ đăng ký', guestClaimed: 'Đã tham gia MeetUGo', removeContact: 'Xóa',
      encountersTitle: 'Cuộc gặp tại sự kiện', noEncounters: 'Các cuộc gặp đang chờ và đã xác nhận sẽ hiển thị sau khi có người quét QR của bạn tại sự kiện.',
      meetingWith: 'Với {name}', eventLabel: 'Sự kiện', statusPending: 'Chờ bạn xác nhận', statusWaitingOwner: 'Đang chờ chủ sở hữu mã QR xác nhận', statusConfirmed: 'Cả hai đã xác nhận', statusDeclined: 'Chưa xác nhận', confirm: 'Xác nhận gặp', decline: 'Không xác nhận',
      guestTitle: 'Chưa có tài khoản?', guestCopy: 'Nhập tên và email. Chúng tôi lưu riêng yêu cầu cho {name} và gửi liên kết an toàn để tạo tài khoản. Họ không thấy email của bạn.',
      guestName: 'Tên của bạn', email: 'Địa chỉ email', guestConsent: 'Tôi đồng ý để MeetUGo lưu tên và email cho yêu cầu kết bạn này và gửi liên kết đăng ký tài khoản.',
      sendInvite: 'Lưu yêu cầu và gửi liên kết đăng ký', guestSaved: 'Yêu cầu của bạn đã được lưu riêng tư.', inviteSent: 'Đã gửi liên kết đăng ký an toàn đến email của bạn.', inviteRecent: 'Yêu cầu đã lưu. Liên kết đăng ký vừa được gửi; hãy kiểm tra hộp thư hoặc thư rác.', inviteError: 'Yêu cầu đã lưu nhưng không gửi được liên kết. Hãy thử lại sau hoặc nhờ bạn bè gửi lại.',
      accountRequired: 'Đăng nhập để gửi lời mời kết bạn. Người nhận cần duyệt trước khi hai bên trở thành bạn bè. Bạn cũng có thể gửi yêu cầu đăng ký riêng tư bên dưới.', friendAdded: 'Đã gửi lời mời kết bạn đến {name}; họ cần duyệt trước khi hai bên trở thành bạn bè.', meetingRecorded: 'Yêu cầu gặp đang chờ {name} xác nhận.', friendRequestApprovalNotice: 'Gửi lời mời chưa thêm người này vào danh sách bạn bè. Họ cần duyệt trước.', friendRequestSent: 'Đã gửi lời mời kết bạn đến {name}. Hai bạn sẽ trở thành bạn bè sau khi họ duyệt.', friendRequestReceived: '{name} đã gửi lời mời kết bạn cho bạn. Hãy xem và duyệt trong trang Bạn bè.', friendAlready: 'Bạn đã là bạn bè với {name}.', meetingWithPendingFriendRequest: 'Đã gửi lời mời kết bạn và lời mời gặp đến {name}. Họ cần duyệt kết bạn và xác nhận cuộc gặp riêng.', meetingWhileRequestReceived: '{name} đã gửi lời mời kết bạn. Hãy duyệt trong trang Bạn bè; yêu cầu gặp đang chờ họ xác nhận.',
      chooseEvent: 'Chọn sự kiện', noKnownEvent: 'Không có sự kiện phù hợp trong khung thời gian gặp mặt. Bạn vẫn có thể gửi lời mời kết bạn.', meetupPrompt: 'Nếu dự định gặp tại một sự kiện phù hợp của người này, hãy chọn và xác nhận bên dưới. MeetUGo không dùng GPS.', confirmMeetupConsent: 'Tôi xác nhận chúng tôi dự định gặp tại sự kiện này. Người kia cũng phải xác nhận.',
      connectFriend: 'Gửi lời mời kết bạn', qrNotFound: 'Mã QR này không hợp lệ hoặc đã ngừng hoạt động.', friendError: 'Không thể hoàn tất yêu cầu kết bạn. Vui lòng thử lại.',
      shareHeading: 'Kế hoạch công khai trên MeetUGo', shareIntro: 'Trang kế hoạch độc lập này có thể xem mà không cần đăng nhập. Kế hoạch cá nhân và chỉ dành cho bạn bè không được chia sẻ tại đây.',
      shareLoading: 'Đang tải kế hoạch…', shareInvalidTitle: 'Không thể xem kế hoạch', shareInvalid: 'Liên kết không hợp lệ hoặc kế hoạch không còn công khai.',
      eventWhen: 'Thời gian', eventWhere: 'Địa điểm', eventType: 'Loại kế hoạch', communityActivity: 'Hoạt động cộng đồng', companionActivity: 'Tìm người đi cùng', publicCommunity: 'Cộng đồng', noLocation: 'Chưa xác nhận địa điểm', mapLink: 'Mở bản đồ địa điểm', shareNoLogin: 'Không cần tài khoản để xem kế hoạch công khai này.', shareJoinCta: 'Tôi quan tâm', shareJoinNotice: 'Phản hồi này lưu “Quan tâm, chưa xác nhận tham gia” vào tài khoản MeetUGo. Đây không phải đăng ký sự kiện hay mua vé. Phản hồi mới mặc định không chia sẻ hồ sơ; lựa chọn hiện có sẽ được giữ nguyên.', shareCommunityJoinNotice: 'Đây là hoạt động cộng đồng công khai. Tiếp tục cũng sẽ tham gia cộng đồng đó và lưu “Quan tâm, chưa xác nhận tham gia”. Đây không phải đăng ký sự kiện hay mua vé. Phản hồi mới mặc định không chia sẻ hồ sơ; lựa chọn hiện có sẽ được giữ nguyên.',
      dateTbd: 'Không có ngày', inviteesLoading: 'Đang tải bạn bè…', noFriendsForPlan: 'Hãy kết bạn trước khi tạo kế hoạch riêng cho bạn bè.', selectFriends: 'Chọn ít nhất một người bạn.', friendPlanOptionTitle: 'Kế hoạch chỉ dành cho bạn bè', friendPlanOptionCopy: 'Chỉ những người bạn chọn mới xem và phản hồi được. Không công khai hay chia sẻ liên kết.', friendInviteLabel: 'Chọn bạn bè được xem kế hoạch này', friendInviteHint: 'Chỉ chọn được bạn bè đã kết nối; tối đa 50 người.',
      privateFriendPlan: 'Chỉ bạn bè', notYourPlan: 'Chỉ người tạo mới sửa được kế hoạch này.',
      locationSearchLabel: 'Tìm địa điểm hoặc ghim trên bản đồ', locationSearchPlaceholder: 'Tìm địa điểm hoặc địa chỉ', locationSearchButton: 'Tìm', locationMapHint: 'Tìm địa điểm, chọn kết quả hoặc chạm bản đồ để ghim. Có thể kéo và phóng to bản đồ.', locationMapLabel: 'Bộ chọn địa điểm trên bản đồ', mapZoomIn: 'Phóng to', mapZoomOut: 'Thu nhỏ', locationMapPrivacy: 'Bản đồ và tìm kiếm địa điểm do cộng đồng OpenStreetMap cung cấp. Tránh tìm địa điểm riêng tư nhạy cảm.',
      sharePlan: 'Chia sẻ trang công khai', shareCopied: 'Đã sao chép liên kết kế hoạch công khai.', shareCopyFailed: 'Không sao chép được. Hãy mở trang chia sẻ rồi sao chép địa chỉ.',
      planMeetupUnknown: 'Thông tin sự kiện không còn công khai.', guestRemoveConfirm: 'Xóa yêu cầu đăng ký của khách này?',
    },
  };

  function normalize(language) {
    return ['en', 'zh', 'vi'].includes(language) ? language : 'en';
  }

  function t(language, key, values = {}) {
    let message = copy[normalize(language)][key] || copy.en[key] || key;
    for (const [name, value] of Object.entries(values)) message = message.replaceAll(`{${name}}`, String(value));
    return message;
  }

  function apply(root, language) {
    const scope = root || document;
    scope.querySelectorAll('[data-social-copy]').forEach((element) => {
      const text = t(language, element.dataset.socialCopy);
      if (element.dataset.socialCopyAttr) element.setAttribute(element.dataset.socialCopyAttr, text);
      else element.textContent = text;
    });
  }

  window.MeetUGoSocialCopy = Object.freeze({ t, apply, normalize });
})();
