(() => {
  const backend = window.MeetUGoBackend;
  const i18n = window.MeetUGoI18n;
  const copy = window.MeetUGoSocialCopy;
  const languageSelect = document.querySelector('#friendLanguage');
  let language = i18n?.initial?.() || 'en';
  let qrScanner = null;
  let selectedSocialEventKey = '';
  let hub = null;

  const $ = (selector) => document.querySelector(selector);
  const t = (key, values = {}) => copy?.t(language, key, values) || key;
  const escapeHTML = (value) => String(value ?? '').replace(/[&<>"']/g, (character) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  }[character]));

  function setLanguage(nextLanguage) {
    language = copy?.normalize(nextLanguage) || 'en';
    i18n?.save?.(language);
    document.documentElement.lang = language === 'zh' ? 'zh-Hant' : language;
    if (languageSelect) languageSelect.value = language;
    copy?.apply(document, language);
    if (hub?.qrCode) renderQr(hub.qrCode);
    if (hub) renderHub(hub);
  }

  function setStatus(message, stateName = 'info') {
    const element = $('#friendPageStatus');
    element.textContent = message;
    element.dataset.state = stateName;
    element.hidden = !message;
  }

  function formatDate(value, timeZone = '') {
    if (!value) return '';
    try {
      return new Intl.DateTimeFormat(i18n?.locales?.[language] || 'en-US', {
        dateStyle: 'medium', timeStyle: 'short', ...(timeZone ? { timeZone } : {}),
      }).format(new Date(value));
    } catch (_) { return new Date(value).toLocaleString(); }
  }

  function friendConnectUrl(code, socialOption = null) {
    const url = new URL('/connect.html', window.MeetUGoSiteUrl.appOrigin());
    url.searchParams.set('friend', code);
    if (socialOption) {
      url.searchParams.set('social_event_type', socialOption.event_type);
      url.searchParams.set('social_event_id', socialOption.event_id);
    }
    return url.toString();
  }

  function socialEventKey(option) {
    return `${option.event_type}:${option.event_id}`;
  }

  function formatSocialEvent(option) {
    const typeLabel = option.event_type === 'companion' ? t('companionActivity')
      : option.event_type === 'friend' ? t('privateFriendPlan') : t('communityActivity');
    const date = option.starts_at ? formatDate(option.starts_at, option.time_zone || '') : t('dateTbd');
    return `${date} · ${option.title || typeLabel} · ${typeLabel}`;
  }

  function renderSocialCheckinOptions(options = []) {
    const select = $('#socialCheckinEvent');
    if (!select) return;
    const requestedKey = selectedSocialEventKey || select.value;
    select.replaceChildren();
    const placeholder = document.createElement('option');
    placeholder.value = '';
    placeholder.textContent = t('chooseEvent');
    select.append(placeholder);
    options.forEach((option) => {
      const entry = document.createElement('option');
      entry.value = socialEventKey(option);
      entry.textContent = formatSocialEvent(option);
      select.append(entry);
    });
    const hasSelected = options.some((option) => socialEventKey(option) === requestedKey);
    selectedSocialEventKey = hasSelected ? requestedKey : '';
    select.value = selectedSocialEventKey;
    select.disabled = options.length === 0;
    $('#socialCheckinAvailability').hidden = options.length > 0;
  }

  function selectedSocialCheckinOption() {
    const key = $('#socialCheckinEvent')?.value || selectedSocialEventKey;
    return (hub?.socialCheckinOptions || []).find((option) => socialEventKey(option) === key) || null;
  }

  function renderQr(code) {
    const wrapper = $('#friendQrCanvas');
    if (!wrapper || typeof window.qrcode !== 'function') {
      if (wrapper) wrapper.textContent = 'QR generation is unavailable.';
      return;
    }
    try {
      const qr = window.qrcode(0, 'M');
      qr.addData(friendConnectUrl(code));
      qr.make();
      const image = document.createElement('img');
      image.alt = 'MeetUGo friend QR code';
      image.width = 176;
      image.height = 176;
      image.src = qr.createDataURL(5, 4);
      wrapper.replaceChildren(image);
      $('#friendQrLinkText').textContent = friendConnectUrl(code);
    } catch (_) {
      wrapper.textContent = 'QR generation is unavailable.';
    }
  }

  function renderFriends(friends) {
    const list = $('#friendList');
    list.replaceChildren();
    if (!friends.length) {
      const item = document.createElement('li');
      item.className = 'social-empty';
      item.textContent = t('friendsEmpty');
      list.append(item);
      return;
    }
    friends.forEach((friend) => {
      const item = document.createElement('li');
      item.className = 'social-list-item';
      const details = document.createElement('div');
      const name = document.createElement('strong');
      const note = document.createElement('small');
      name.textContent = friend.display_name || t('navFriends');
      note.textContent = friend.connected_at ? formatDate(friend.connected_at) : '';
      details.append(name, note);
      item.append(details);
      list.append(item);
    });
  }

  function renderFriendRequests(requests) {
    const incoming = requests.filter((request) => request.request_direction === 'incoming');
    const outgoing = requests.filter((request) => request.request_direction === 'outgoing');
    const renderList = (entries, listSelector, emptySelector, direction) => {
      const list = $(listSelector);
      const empty = $(emptySelector);
      list.replaceChildren();
      empty.hidden = entries.length > 0;
      entries.forEach((request) => {
        const item = document.createElement('li');
        item.className = `social-list-item friend-request-item ${direction === 'incoming' ? 'friend-request-incoming' : 'friend-request-outgoing'}`;
        const details = document.createElement('div');
        const name = document.createElement('strong');
        const note = document.createElement('small');
        name.textContent = request.other_name || t('navFriends');
        note.textContent = direction === 'incoming'
          ? t('friendRequestReceivedAt', { date: formatDate(request.created_at) })
          : t('friendRequestWaiting');
        details.append(name, note);
        item.append(details);
        if (direction === 'incoming') {
          const actions = document.createElement('div');
          actions.className = 'friend-request-actions';
          for (const [decision, labelKey, buttonClass] of [
            ['accept', 'approveFriendRequest', 'button button-primary'],
            ['decline', 'declineFriendRequest', 'button button-secondary'],
          ]) {
            const button = document.createElement('button');
            button.type = 'button';
            button.className = buttonClass;
            button.dataset.friendRequestAction = '';
            button.dataset.friendRequestId = request.request_id;
            button.dataset.friendRequestDecision = decision;
            button.textContent = t(labelKey);
            actions.append(button);
          }
          item.append(actions);
        }
        list.append(item);
      });
    };
    renderList(incoming, '#incomingFriendRequests', '#incomingRequestsEmpty', 'incoming');
    renderList(outgoing, '#outgoingFriendRequests', '#outgoingRequestsEmpty', 'outgoing');
  }

  function renderGuestContacts(contacts) {
    const list = $('#guestContactList');
    const empty = $('#contactEmpty');
    list.replaceChildren();
    empty.hidden = contacts.length > 0;
    contacts.forEach((contact) => {
      const item = document.createElement('li');
      item.className = 'social-list-item';
      const details = document.createElement('div');
      const name = document.createElement('strong');
      const status = document.createElement('small');
      name.textContent = contact.display_name || t('navFriends');
      status.textContent = contact.status === 'claimed' ? t('guestClaimed') : t('guestPending');
      details.append(name, status);
      const remove = document.createElement('button');
      remove.type = 'button';
      remove.className = 'button button-plain';
      remove.dataset.deleteGuestContact = contact.id;
      remove.textContent = t('removeContact');
      item.append(details, remove);
      list.append(item);
    });
  }

  function renderEncounters(encounters) {
    const list = $('#encounterList');
    const empty = $('#encounterEmpty');
    list.replaceChildren();
    empty.hidden = encounters.length > 0;
    encounters.forEach((encounter) => {
      const item = document.createElement('li');
      item.className = `social-list-item ${encounter.status === 'pending' && encounter.needs_confirmation ? 'encounter-pending' : ''}`;
      const details = document.createElement('div');
      const title = document.createElement('strong');
      const meta = document.createElement('small');
      title.textContent = t('meetingWith', { name: encounter.other_name || t('navFriends') });
      const eventTitle = encounter.event_title || t('planMeetupUnknown');
      const eventTime = formatDate(encounter.event_starts_at, encounter.event_time_zone || '');
      meta.textContent = [eventTitle, eventTime].filter(Boolean).join(' · ');
      details.append(title, meta);
      item.append(details);
      const actions = document.createElement('div');
      if (encounter.status === 'pending' && encounter.needs_confirmation) {
        actions.className = 'encounter-actions';
        for (const [decision, label] of [['confirm', t('confirm')], ['decline', t('decline')]]) {
          const button = document.createElement('button');
          button.type = 'button';
          button.className = decision === 'confirm' ? 'button button-primary' : 'button button-secondary';
          button.dataset.encounterDecision = decision;
          button.dataset.encounterId = encounter.id;
          button.textContent = label;
          actions.append(button);
        }
      } else {
        const status = document.createElement('small');
        status.textContent = encounter.status === 'confirmed' ? t('statusConfirmed')
          : encounter.status === 'declined' ? t('statusDeclined')
            : encounter.status === 'pending' ? t('statusWaitingOwner') : t('statusDeclined');
        actions.append(status);
      }
      item.append(actions);
      list.append(item);
    });
  }

  function renderHub(value) {
    $('#friendHub').hidden = false;
    renderFriendRequests(value.requests || []);
    renderFriends(value.friends || []);
    renderGuestContacts(value.guestContacts || []);
    renderEncounters(value.encounters || []);
    renderSocialCheckinOptions(value.socialCheckinOptions || []);
    if (value.qrCode) renderQr(value.qrCode);
  }

  async function loadHub() {
    try {
      await backend.claimGuestFriendContacts();
    } catch (_) {
      // The RPC returns zero when the account has no verified guest contact to claim.
    }
    hub = await backend.loadFriendHub();
    try {
      hub.socialCheckinOptions = await backend.getMyMeetupOptions();
    } catch (_) {
      hub.socialCheckinOptions = [];
    }
    renderHub(hub);
  }

  function readCode(value) {
    const input = String(value || '').trim();
    if (!input) return '';
    let candidate = input;
    try {
      const url = new URL(input, window.location.origin);
      candidate = url.searchParams.get('friend') || url.searchParams.get('friend_code') || input;
    } catch (_) { /* Accept UUID-only values below. */ }
    return /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(candidate) ? candidate : '';
  }

  function navigateToCode(value) {
    const code = readCode(value);
    if (!code) {
      $('#scanStatus').textContent = t('qrNotFound');
      $('#scanStatus').dataset.state = 'error';
      return false;
    }
    stopCamera();
    window.location.assign(friendConnectUrl(code, selectedSocialCheckinOption()));
    return true;
  }

  function ensureQrScanner() {
    if (!qrScanner && window.MeetUGoQrScanner?.create) {
      qrScanner = window.MeetUGoQrScanner.create({
        video: $('#scanVideo'),
        accept: (value) => Boolean(readCode(value)),
        onScan: navigateToCode,
        onState: (state) => {
          const button = $('#startCamera');
          if (button) button.textContent = t(state === 'scanning' || state === 'starting' ? 'stopCamera' : 'startCamera');
        },
      });
    }
    return qrScanner;
  }

  function stopCamera() {
    qrScanner?.stop();
    $('#scanVideo').srcObject = null;
    $('#scanVideo').hidden = true;
    $('#startCamera').textContent = t('startCamera');
  }

  async function startCamera() {
    const scanner = ensureQrScanner();
    if (scanner?.isScanning || scanner?.isStarting) {
      stopCamera();
      return;
    }
    if (!scanner || !window.MeetUGoQrScanner?.supported()) {
      $('#scanStatus').textContent = t('cameraUnavailable');
      $('#scanStatus').dataset.state = 'error';
      return;
    }
    try {
      await scanner.start();
      $('#scanStatus').textContent = '';
      delete $('#scanStatus').dataset.state;
    } catch (_) {
      stopCamera();
      $('#scanStatus').textContent = t('cameraUnavailable');
      $('#scanStatus').dataset.state = 'error';
    }
  }

  async function scanImage(file) {
    if (!file) return;
    const scanner = ensureQrScanner();
    if (!scanner || !window.MeetUGoQrScanner?.supported()) {
      $('#scanStatus').textContent = t('cameraUnavailable');
      $('#scanStatus').dataset.state = 'error';
      return;
    }
    try {
      const value = await scanner.scanImage(file);
      if (!value || !navigateToCode(value)) {
        $('#scanStatus').textContent = t('qrNotFound');
        $('#scanStatus').dataset.state = 'error';
      }
    } catch (_) {
      $('#scanStatus').textContent = t('cameraUnavailable');
      $('#scanStatus').dataset.state = 'error';
    }
  }

  async function copyFriendLink() {
    const value = friendConnectUrl(hub.qrCode);
    try {
      await navigator.clipboard.writeText(value);
    } catch (_) {
      const input = document.createElement('textarea');
      input.value = value;
      input.style.position = 'fixed';
      input.style.opacity = '0';
      document.body.append(input);
      input.select();
      document.execCommand('copy');
      input.remove();
    }
    setStatus(t('friendLinkCopied'), 'success');
  }

  async function handleHubAction(event) {
    const friendRequestButton = event.target.closest('[data-friend-request-action]');
    if (friendRequestButton) {
      const requestItem = friendRequestButton.closest('.friend-request-item');
      requestItem?.querySelectorAll('button').forEach((button) => { button.disabled = true; });
      const decision = friendRequestButton.dataset.friendRequestDecision;
      try {
        await backend.reviewFriendRequest(friendRequestButton.dataset.friendRequestId, decision);
        await loadHub();
        setStatus(t(decision === 'accept' ? 'friendRequestAccepted' : 'friendRequestDeclined'), 'success');
      } catch (_) {
        setStatus(t('friendError'), 'error');
        requestItem?.querySelectorAll('button').forEach((button) => { button.disabled = false; });
      }
      return;
    }
    const decisionButton = event.target.closest('[data-encounter-decision]');
    if (decisionButton) {
      decisionButton.disabled = true;
      try {
        await backend.resolveFriendEncounter(decisionButton.dataset.encounterId, decisionButton.dataset.encounterDecision);
        await loadHub();
      } catch (_) {
        setStatus(t('friendError'), 'error');
        decisionButton.disabled = false;
      }
      return;
    }
    const deleteButton = event.target.closest('[data-delete-guest-contact]');
    if (deleteButton) {
      if (!window.confirm(t('guestRemoveConfirm'))) return;
      deleteButton.disabled = true;
      try {
        await backend.deleteGuestFriendContact(deleteButton.dataset.deleteGuestContact);
        await loadHub();
      } catch (_) {
        setStatus(t('friendError'), 'error');
        deleteButton.disabled = false;
      }
    }
  }

  async function initialize() {
    setLanguage(language);
    if (languageSelect) languageSelect.addEventListener('change', () => setLanguage(languageSelect.value));
    if (!backend || !await backend.initialize()) {
      $('#friendAuthRequired').hidden = false;
      return;
    }
    try {
      const session = await backend.getSession();
      if (!session?.user) {
        $('#friendAuthRequired').hidden = false;
        return;
      }
      $('#friendAuthRequired').hidden = true;
      await loadHub();
    } catch (_) {
      setStatus(t('friendError'), 'error');
      $('#friendAuthRequired').hidden = false;
    }
  }

  $('#copyFriendLink').addEventListener('click', copyFriendLink);
  $('#socialCheckinEvent').addEventListener('change', (event) => {
    selectedSocialEventKey = event.currentTarget.value;
  });
  $('#startCamera').addEventListener('click', startCamera);
  $('#openFriendLink').addEventListener('click', () => navigateToCode($('#friendLinkInput').value));
  $('#friendLinkInput').addEventListener('keydown', (event) => {
    if (event.key === 'Enter') {
      event.preventDefault();
      navigateToCode($('#friendLinkInput').value);
    }
  });
  $('#qrImageInput').addEventListener('change', (event) => scanImage(event.currentTarget.files?.[0]));
  $('#friendHub').addEventListener('click', handleHubAction);
  window.addEventListener('beforeunload', stopCamera);
  initialize();
})();
