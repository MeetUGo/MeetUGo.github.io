(() => {
  const i18n = window.MeetUGoI18n;
  const copy = window.MeetUGoSocialCopy;
  const languageSelect = document.querySelector('#connectLanguage');
  let language = i18n?.initial?.() || 'en';
  let friendCode = '';
  let friend = null;
  let currentSession = null;
  let meetupOptions = [];

  function t(key, values = {}) { return copy?.t(language, key, values) || key; }

  function setLanguage(nextLanguage) {
    language = copy?.normalize(nextLanguage) || 'en';
    i18n?.save?.(language);
    document.documentElement.lang = language === 'zh' ? 'zh-Hant' : language;
    if (languageSelect) languageSelect.value = language;
    copy?.apply(document, language);
    if (friend) $('#guestInviteCopy').textContent = t('guestCopy', { name: friend.display_name || t('navFriends') });
    renderMeetupOptions();
  }

  function $(selector) { return document.querySelector(selector); }

  function setStatus(message, stateName = 'info') {
    const element = $('#connectStatus');
    element.textContent = message;
    element.dataset.state = stateName;
    element.hidden = !message;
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
    $('#friendProfileHint').textContent = currentSession?.user ? t('friendRequestApprovalNotice') : t('accountRequired');
    $('#guestInviteCopy').textContent = t('guestCopy', { name: profile.display_name || t('navFriends') });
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
    $('#meetupConfirmWrap').hidden = !select.value;
    $('#meetupConfirm').checked = false;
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

  async function loadPage() {
    const params = new URLSearchParams(window.location.search);
    friendCode = readFriendCodeFromText(params.get('friend') || '');
    if (!friendCode || !window.MeetUGoBackend?.initialize) {
      setFriendPreview(null);
      return;
    }
    const backend = window.MeetUGoBackend;
    try {
      if (!await backend.initialize()) throw new Error('Account service unavailable');
      currentSession = await backend.getSession();
      const profile = await backend.lookupFriendQrCode(friendCode);
      setFriendPreview(profile);
      if (!profile) return;
      if (currentSession?.user) {
        if (profile.user_id === currentSession.user.id) {
          setStatus(t('qrNotFound'), 'error');
          $('#signedInConnect').hidden = true;
          return;
        }
        try { await backend.claimGuestFriendContacts(); } catch (_) { /* A pending guest request is optional. */ }
        try {
          meetupOptions = await backend.getQrMeetupOptions(friendCode);
        } catch (_) {
          meetupOptions = [];
        }
        $('#signedInConnect').hidden = false;
        $('#guestConnect').hidden = true;
        renderMeetupOptions();
      } else {
        $('#signedInConnect').hidden = true;
        $('#guestConnect').hidden = false;
        const appUrl = new URL('/', window.location.origin);
        appUrl.searchParams.set('friend_code', friendCode);
        $('#signInForConnect').href = `${appUrl.pathname}${appUrl.search}`;
      }
    } catch (_) {
      setStatus(t('friendError'), 'error');
    }
  }

  async function connectFriend() {
    if (!currentSession?.user || !friend) return;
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
    const button = $('#connectFriendButton');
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

  async function submitGuestRequest(event) {
    event.preventDefault();
    if (!friendCode || !friend) return;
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
  $('#guestConnectForm').addEventListener('submit', submitGuestRequest);
  loadPage();
})();
