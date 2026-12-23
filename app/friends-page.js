(() => {
  const backend = window.MeetUGoBackend;
  const i18n = window.MeetUGoI18n;
  const copy = window.MeetUGoSocialCopy;
  const languageSelect = document.querySelector('#friendLanguage');
  let language = i18n?.initial?.() || 'en';
  let cameraStream = null;
  let scanFrameId = 0;
  let barcodeDetector = null;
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

  function friendConnectUrl(code) {
    const url = new URL('/connect.html', window.location.origin);
    url.searchParams.set('friend', code);
    return url.toString();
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
    if (value.qrCode) renderQr(value.qrCode);
  }

  async function loadHub() {
    try {
      await backend.claimGuestFriendContacts();
    } catch (_) {
      // The RPC returns zero when the account has no verified guest contact to claim.
    }
    hub = await backend.loadFriendHub();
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
    window.location.assign(friendConnectUrl(code));
    return true;
  }

  function stopCamera() {
    if (scanFrameId) cancelAnimationFrame(scanFrameId);
    scanFrameId = 0;
    if (cameraStream) cameraStream.getTracks().forEach((track) => track.stop());
    cameraStream = null;
    $('#scanVideo').srcObject = null;
    $('#scanVideo').hidden = true;
    $('#startCamera').textContent = t('startCamera');
  }

  async function scanFrame() {
    if (!cameraStream || !barcodeDetector) return;
    const video = $('#scanVideo');
    if (video.readyState >= HTMLMediaElement.HAVE_CURRENT_DATA) {
      try {
        const codes = await barcodeDetector.detect(video);
        const match = codes.find((entry) => readCode(entry.rawValue));
        if (match) {
          navigateToCode(match.rawValue);
          return;
        }
      } catch (_) { /* Continue scanning the next frame. */ }
    }
    scanFrameId = requestAnimationFrame(scanFrame);
  }

  async function startCamera() {
    if (cameraStream) {
      stopCamera();
      return;
    }
    if (typeof window.BarcodeDetector !== 'function' || !navigator.mediaDevices?.getUserMedia) {
      $('#scanStatus').textContent = t('cameraUnavailable');
      $('#scanStatus').dataset.state = 'error';
      return;
    }
    try {
      barcodeDetector = new window.BarcodeDetector({ formats: ['qr_code'] });
      cameraStream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: 'environment' } }, audio: false });
      const video = $('#scanVideo');
      video.srcObject = cameraStream;
      video.hidden = false;
      await video.play();
      $('#startCamera').textContent = t('stopCamera');
      $('#scanStatus').textContent = '';
      scanFrameId = requestAnimationFrame(scanFrame);
    } catch (_) {
      stopCamera();
      $('#scanStatus').textContent = t('cameraUnavailable');
      $('#scanStatus').dataset.state = 'error';
    }
  }

  async function scanImage(file) {
    if (!file) return;
    if (typeof window.BarcodeDetector !== 'function' || typeof createImageBitmap !== 'function') {
      $('#scanStatus').textContent = t('cameraUnavailable');
      $('#scanStatus').dataset.state = 'error';
      return;
    }
    try {
      const detector = new window.BarcodeDetector({ formats: ['qr_code'] });
      const bitmap = await createImageBitmap(file);
      const results = await detector.detect(bitmap);
      bitmap.close?.();
      const match = results.find((entry) => readCode(entry.rawValue));
      if (!match || !navigateToCode(match.rawValue)) {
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
