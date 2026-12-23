(() => {
  const i18n = window.MeetUGoI18n;
  const copy = window.MeetUGoSocialCopy;
  const languageSelect = document.querySelector('#connectLanguage');
  let language = i18n?.initial?.() || 'en';
  let friendCode = '';
  let friend = null;
  let currentSession = null;
  let meetupOptions = [];
  let socialEvent = null;
  let socialEventOption = null;
  let socialFriendStatus = 'unknown';
  let socialEventLoadFailed = false;
  let socialCheckinConfirmed = false;
  let socialCheckinSaved = false;
  let busyAction = '';

  function t(key, values = {}) { return copy?.t(language, key, values) || key; }
  function $(selector) { return document.querySelector(selector); }

  function setStatus(message, stateName = 'info') {
    const element = $('#connectStatus');
    element.textContent = message;
    element.dataset.state = stateName;
    element.hidden = !message;
  }

  function setLanguage(nextLanguage) {
    language = copy?.normalize(nextLanguage) || 'en';
    i18n?.save?.(language);
    document.documentElement.lang = language === 'zh' ? 'zh-Hant' : language;
    if (languageSelect) languageSelect.value = language;
    copy?.apply(document, language);
    if (friend) {
      setFriendPreview(friend);
      if ($('#guestConnect').hidden === false) renderGuestConnect();
    }
    renderMeetupOptions();
    renderSocialFriendAction();
    renderSocialCheckin();
  }

  function parseSocialEvent(params) {
    const eventType = params.get('social_event_type') || '';
    const eventId = params.get('social_event_id') || '';
    const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
    if (!['plan', 'companion', 'friend'].includes(eventType) || !uuidPattern.test(eventId)) return null;
    return { event_type: eventType, event_id: eventId };
  }

  function setFriendPreview(profile) {
    friend = profile;
    if (!profile) {
      $('#friendPreview').hidden = true;
      setStatus(t('qrNotFound'), 'error');
      return;
    }
    $('#friendPreview').hidden = false;
    $('#friendDisplayName').textContent = profile.display_name || t('navFriends');
    let hintKey = currentSession?.user ? 'friendRequestApprovalNotice' : 'accountRequired';
    if (socialEvent) {
      hintKey = !currentSession?.user ? 'socialCheckinRequiresAccount'
        : socialFriendStatus === 'friend' ? 'socialCheckinFriendReady'
          : socialFriendStatus === 'unknown' ? 'socialCheckinLoadFailed' : 'socialCheckinNotFriend';
    }
    $('#friendProfileHint').textContent = t(hintKey, { name: profile.display_name || t('navFriends') });
  }

  function formatEvent(option) {
    const zone = option.time_zone || 'UTC';
    let time = option.starts_at || '';
    try {
      time = new Intl.DateTimeFormat(i18n?.locales?.[language] || 'en-US', {
        dateStyle: 'medium', timeStyle: 'short', timeZone: zone,
      }).format(new Date(option.starts_at));
    } catch (_) { /* Keep ISO timestamp if the zone cannot be formatted. */ }
    const typeLabel = option.event_type === 'companion' ? t('companionActivity')
      : option.event_type === 'friend' ? t('privateFriendPlan') : t('communityActivity');
    return `${time} · ${option.title || typeLabel} · ${typeLabel} (${zone})`;
  }

  function renderMeetupOptions() {
    const select = $('#meetupEvent');
    if (!select) return;
    $('#meetupSelection').hidden = Boolean(socialEvent);
    select.replaceChildren();
    const placeholder = document.createElement('option');
    placeholder.value = '';
    placeholder.textContent = t('chooseEvent');
    select.append(placeholder);
    for (const option of meetupOptions) {
      const entry = document.createElement('option');
      entry.value = `${option.event_type}:${option.event_id}`;
      entry.textContent = formatEvent(option);
      select.append(entry);
    }
    $('#meetupAvailability').hidden = meetupOptions.length > 0;
    $('#meetupConfirmWrap').hidden = !select.value || Boolean(socialEvent);
    $('#meetupConfirm').checked = false;
  }

  function renderGuestConnect() {
    if (!friend || !$('#guestConnect')) return;
    if (socialEvent) {
      $('#guestConnectTitle').textContent = t('socialCheckinTitle');
      $('#guestConnectCopy').textContent = t('socialCheckinRequiresAccount');
      $('#guestConnectForm').hidden = true;
    } else {
      $('#guestConnectTitle').textContent = t('guestTitle');
      $('#guestConnectCopy').textContent = t('guestCopy', { name: friend.display_name || t('navFriends') });
      $('#guestConnectForm').hidden = false;
    }
  }

  function renderSocialFriendAction() {
    if (!socialEvent || !friend || !$('#connectFriendButton')) return;
    const button = $('#connectFriendButton');
    if (socialFriendStatus === 'friend') return;
    if (socialFriendStatus === 'unknown') {
      button.textContent = t('working');
      button.disabled = true;
      return;
    }
    const isPending = socialFriendStatus === 'pending' || socialFriendStatus === 'pending-incoming';
    button.textContent = t(socialFriendStatus === 'pending-incoming' ? 'socialCheckinRequestIncoming'
      : socialFriendStatus === 'pending' ? 'socialCheckinRequestSent' : 'socialCheckinAddFriend');
    button.disabled = isPending || busyAction === 'friend-request';
  }

  function renderSocialCheckin() {
    const panel = $('#socialCheckin');
    const unavailable = $('#socialCheckinUnavailable');
    if (!panel || !unavailable) return;
    panel.hidden = true;
    unavailable.hidden = true;
    if (!socialEvent || !currentSession?.user || !friend) return;

    if (socialFriendStatus === 'unknown' || (socialFriendStatus === 'friend' && socialEventLoadFailed)) {
      unavailable.hidden = false;
      $('#socialCheckinUnavailableCopy').textContent = t('socialCheckinLoadFailed');
      return;
    }
    if (socialFriendStatus === 'friend' && !socialEventOption) {
      unavailable.hidden = false;
      $('#socialCheckinUnavailableCopy').textContent = t('socialCheckinEventUnavailable');
      return;
    }
    if (socialFriendStatus !== 'friend' || !socialEventOption) return;

    panel.hidden = false;
    $('#socialCheckinEventTitle').textContent = formatEvent(socialEventOption);
    $('#socialCheckinFriendHint').textContent = t('socialCheckinFriendReady', {
      name: friend.display_name || t('navFriends'),
    });
    $('#socialCheckinConsentWrap').hidden = false;
    $('#socialCheckinConsent').checked = socialCheckinConfirmed;
    const button = $('#socialCheckinButton');
    button.disabled = busyAction === 'social-checkin' || socialCheckinSaved || !socialCheckinConfirmed;
    button.textContent = t(busyAction === 'social-checkin' ? 'working'
      : socialCheckinSaved ? 'socialCheckinDone' : 'socialCheckinButton');
  }

  function readFriendCodeFromText(value) {
    const input = String(value || '').trim();
    if (!input) return '';
    let candidate = input;
    try {
      const url = new URL(input, window.location.origin);
      candidate = url.searchParams.get('friend') || url.searchParams.get('friend_code') || input;
    } catch (_) {
      // A pasted UUID is accepted directly below.
    }
    return /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(candidate) ? candidate : '';
  }

  async function loadSocialCheckinTarget() {
    const [optionsResult, friendsResult] = await Promise.allSettled([
      window.MeetUGoBackend.getQrMeetupOptions(friendCode),
      window.MeetUGoBackend.getMyFriends(),
    ]);
    const options = optionsResult.status === 'fulfilled' ? optionsResult.value : [];
    const friends = friendsResult.status === 'fulfilled' ? friendsResult.value : [];
    socialEventLoadFailed = optionsResult.status !== 'fulfilled';
    socialEventOption = (options || []).find((option) => option.event_type === socialEvent.event_type
      && String(option.event_id) === socialEvent.event_id) || null;
    socialFriendStatus = friendsResult.status !== 'fulfilled' ? 'unknown'
      : (friends || []).some((entry) => String(entry.user_id) === String(friend.user_id)) ? 'friend' : 'not-friend';
    socialCheckinConfirmed = false;
    socialCheckinSaved = false;
    $('#guestConnect').hidden = true;
    if (socialFriendStatus === 'friend' || socialFriendStatus === 'unknown') {
      $('#signedInConnect').hidden = true;
    } else {
      $('#signedInConnect').hidden = false;
      $('#meetupSelection').hidden = true;
    }
    setFriendPreview(friend);
    renderSocialFriendAction();
    renderSocialCheckin();
  }

  async function loadPage() {
    const params = new URLSearchParams(window.location.search);
    friendCode = readFriendCodeFromText(params.get('friend') || '');
    socialEvent = parseSocialEvent(params);
    if (!friendCode || !window.MeetUGoBackend?.initialize) {
      setFriendPreview(null);
      return;
    }
    const backend = window.MeetUGoBackend;
    try {
      if (!await backend.initialize()) throw new Error('Account service unavailable');
      currentSession = await backend.getSession();
      friend = await backend.lookupFriendQrCode(friendCode);
      setFriendPreview(friend);
      if (!friend) return;
      if (currentSession?.user) {
        if (friend.user_id === currentSession.user.id) {
          setStatus(t('qrNotFound'), 'error');
          $('#signedInConnect').hidden = true;
          $('#socialCheckin').hidden = true;
          return;
        }
        try { await backend.claimGuestFriendContacts(); } catch (_) { /* Claiming a guest request is optional. */ }
        if (socialEvent) {
          await loadSocialCheckinTarget();
        } else {
          try {
            meetupOptions = await backend.getQrMeetupOptions(friendCode);
          } catch (_) {
            meetupOptions = [];
          }
          $('#signedInConnect').hidden = false;
          $('#guestConnect').hidden = true;
          renderMeetupOptions();
        }
      } else {
        $('#signedInConnect').hidden = true;
        $('#guestConnect').hidden = false;
        renderGuestConnect();
        const appUrl = new URL('/', window.location.origin);
        appUrl.searchParams.set('friend_code', friendCode);
        if (socialEvent) {
          appUrl.searchParams.set('social_event_type', socialEvent.event_type);
          appUrl.searchParams.set('social_event_id', socialEvent.event_id);
        }
        $('#signInForConnect').href = `${appUrl.pathname}${appUrl.search}`;
      }
    } catch (_) {
      setStatus(t('friendError'), 'error');
    }
  }

  async function connectFriend() {
    if (!currentSession?.user || !friend) return;
    const button = $('#connectFriendButton');
    if (socialEvent) {
      if (socialFriendStatus === 'friend' || socialFriendStatus === 'pending' || socialFriendStatus === 'pending-incoming') return;
      button.disabled = true;
      busyAction = 'friend-request';
      setStatus('');
      try {
        const result = await window.MeetUGoBackend.connectFriendByCode(friendCode);
        const name = friend.display_name || t('navFriends');
        if (result?.request_status === 'already_friends') {
          socialFriendStatus = 'friend';
          socialCheckinSaved = false;
          $('#signedInConnect').hidden = true;
          setFriendPreview(friend);
          renderSocialCheckin();
          setStatus(t('friendAlready', { name }), 'success');
        } else if (result?.request_status === 'pending_incoming') {
          socialFriendStatus = 'pending-incoming';
          button.textContent = t('socialCheckinRequestIncoming');
          setStatus(t('friendRequestReceived', { name }), 'success');
        } else {
          socialFriendStatus = 'pending';
          button.textContent = t('socialCheckinRequestSent');
          setStatus(t('socialCheckinRequestSent', { name }), 'success');
        }
      } catch (_) {
        setStatus(t('friendError'), 'error');
      } finally {
        busyAction = '';
        button.disabled = socialFriendStatus === 'pending' || socialFriendStatus === 'pending-incoming';
      }
      return;
    }

    const selected = $('#meetupEvent').value;
    let eventType = null;
    let eventId = null;
    if (selected) {
      if (!$('#meetupConfirm').checked) {
        setStatus(t('confirmMeetupConsent'), 'error');
        $('#meetupConfirm').focus();
        return;
      }
      [eventType, eventId] = selected.split(':');
    }
    button.disabled = true;
    setStatus('');
    try {
      const result = await window.MeetUGoBackend.connectFriendByCode(friendCode, eventType, eventId);
      const name = friend.display_name || t('navFriends');
      if (result?.request_status === 'already_friends') {
        setStatus(eventId ? t('meetingRecorded', { name }) : t('friendAlready', { name }), 'success');
      } else if (result?.request_status === 'pending_incoming') {
        setStatus(eventId ? t('meetingWhileRequestReceived', { name }) : t('friendRequestReceived', { name }), 'success');
      } else {
        setStatus(eventId ? t('meetingWithPendingFriendRequest', { name }) : t('friendRequestSent', { name }), 'success');
      }
    } catch (_) {
      setStatus(t('friendError'), 'error');
    } finally {
      button.disabled = false;
    }
  }

  function socialCheckinError(error) {
    const message = `${error?.code || ''} ${error?.message || error || ''}`.toLowerCase();
    if (/must be friends|not friends/.test(message)) return 'socialCheckinNotFriend';
    if (/event is not available|event.*check-in/.test(message)) return 'socialCheckinEventUnavailable';
    if (/qr code not found/.test(message)) return 'qrNotFound';
    return 'friendError';
  }

  async function recordSocialCheckin() {
    if (!currentSession?.user || socialFriendStatus !== 'friend' || !socialEventOption || !socialEvent) return;
    if (!socialCheckinConfirmed) {
      setStatus(t('socialCheckinConsent'), 'error');
      $('#socialCheckinConsent').focus();
      return;
    }
    busyAction = 'social-checkin';
    renderSocialCheckin();
    setStatus('');
    try {
      const result = await window.MeetUGoBackend.recordSocialActivityCheckin(
        friendCode, socialEvent.event_type, socialEvent.event_id,
      );
      const key = result?.already_checked_in ? 'socialCheckinAlready' : 'socialCheckinSaved';
      setStatus(t(key, { name: friend.display_name || t('navFriends') }), 'success');
      socialCheckinSaved = true;
    } catch (error) {
      const key = socialCheckinError(error);
      setStatus(t(key, { name: friend.display_name || t('navFriends') }), 'error');
      if (key === 'socialCheckinNotFriend') {
        socialFriendStatus = 'not-friend';
        setFriendPreview(friend);
        $('#signedInConnect').hidden = false;
        $('#meetupSelection').hidden = true;
        $('#connectFriendButton').textContent = t('socialCheckinAddFriend');
      } else if (key === 'socialCheckinEventUnavailable') {
        socialEventOption = null;
      }
    } finally {
      busyAction = '';
      renderSocialCheckin();
    }
  }

  async function submitGuestRequest(event) {
    event.preventDefault();
    if (!friendCode || !friend || socialEvent) return;
    const displayName = $('#guestDisplayName').value.trim();
    const email = $('#guestEmail').value.trim();
    if (!displayName || !email || !$('#guestConsent').checked || !$('#guestEmail').checkValidity()) {
      setStatus(t('friendError'), 'error');
      return;
    }
    const button = event.currentTarget.querySelector('[type="submit"]');
    button.disabled = true;
    setStatus('');
    try {
      const record = await window.MeetUGoBackend.recordGuestFriendScan(friendCode, displayName, email, true);
      const shouldSend = Boolean(record?.should_send_invite ?? record?.shouldSendInvite);
      if (!shouldSend) {
        setStatus(t('inviteRecent'), 'success');
      } else {
        try {
          await window.MeetUGoBackend.requestGuestFriendInvite(email, displayName, friendCode, language);
          setStatus(t('inviteSent'), 'success');
        } catch (_) {
          setStatus(t('inviteError'), 'error');
        }
      }
      $('#guestConnectForm').hidden = true;
    } catch (_) {
      setStatus(t('friendError'), 'error');
    } finally {
      button.disabled = false;
    }
  }

  if (languageSelect) {
    setLanguage(language);
    languageSelect.addEventListener('change', () => setLanguage(languageSelect.value));
  }
  $('#connectFriendButton').addEventListener('click', connectFriend);
  $('#meetupEvent').addEventListener('change', () => {
    $('#meetupConfirmWrap').hidden = !$('#meetupEvent').value;
    $('#meetupConfirm').checked = false;
  });
  $('#socialCheckinConsent').addEventListener('change', (event) => {
    socialCheckinConfirmed = event.currentTarget.checked;
    renderSocialCheckin();
  });
  $('#socialCheckinButton').addEventListener('click', recordSocialCheckin);
  $('#guestConnectForm').addEventListener('submit', submitGuestRequest);
  loadPage();
})();
