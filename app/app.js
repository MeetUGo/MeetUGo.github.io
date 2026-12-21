(() => {
  const STORAGE_KEY = 'meetugo.alpha.0_1';
  const NOTICE_KEY = 'meetugo.alpha.notice.dismissed';
  const $ = (selector, scope = document) => scope.querySelector(selector);
  const $$ = (selector, scope = document) => [...scope.querySelectorAll(selector)];

  const dateAt = (daysAhead, hour, minute = 0) => {
    const date = new Date();
    date.setDate(date.getDate() + daysAhead);
    date.setHours(hour, minute, 0, 0);
    return date.toISOString();
  };

  const seedState = () => ({
    version: 1,
    communities: [
      { id: 'demo-design', name: '西貢咖啡與設計', city: '胡志明市', topic: '咖啡・設計', description: '分享喜歡的咖啡店、展覽和城市裡的新點子。', joined: true, sample: true },
      { id: 'demo-outdoors', name: '週末戶外慢行', city: '胡志明市', topic: '散步・戶外', description: '不趕路的散步、近郊小旅行與輕鬆戶外活動。', joined: true, sample: true },
      { id: 'demo-reading', name: '城市裡的閱讀角', city: '胡志明市', topic: '閱讀・文化', description: '交換一本最近喜歡的書，也認識新的閱讀夥伴。', joined: false, sample: true },
    ],
    events: [
      { id: 'demo-event-1', communityId: 'demo-design', title: '週末慢慢喝：找一間新的咖啡店', startsAt: dateAt(2, 9, 30), location: 'Thảo Điền，集合點待確認', description: '選一間大家都沒去過的店，喝咖啡、聊最近在做的事。', sample: true },
      { id: 'demo-event-2', communityId: 'demo-outdoors', title: '河邊散步，順路看夕陽', startsAt: dateAt(4, 16, 0), location: '第二郡河岸步道', description: '輕鬆走一小段，不需要特別裝備；下雨就改期。', sample: true },
      { id: 'demo-event-3', communityId: 'demo-design', title: '一起逛週末小型設計市集', startsAt: dateAt(6, 14, 0), location: '第一郡，市集入口', description: '看看本地創作者的作品，想逛多久都可以。', sample: true },
    ],
  });

  function readState() {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
      if (saved && saved.version === 1 && Array.isArray(saved.communities) && Array.isArray(saved.events)) {
        return saved;
      }
    } catch (_) { /* Recover from disabled storage or an older/corrupt local value. */ }
    return seedState();
  }

  let state = readState();
  let activeFilter = 'all';
  let toastTimeout;

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
      return true;
    } catch (_) {
      showToast('瀏覽器無法儲存資料；可檢查儲存空間或隱私設定。');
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

  function dateParts(value) {
    const date = new Date(value);
    return {
      month: new Intl.DateTimeFormat('zh-TW', { month: 'short' }).format(date).replace('月', ''),
      day: new Intl.DateTimeFormat('zh-TW', { day: '2-digit' }).format(date),
      full: new Intl.DateTimeFormat('zh-TW', { month: 'long', day: 'numeric', weekday: 'short' }).format(date),
      time: new Intl.DateTimeFormat('zh-TW', { hour: '2-digit', minute: '2-digit', hour12: false }).format(date),
    };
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
    select.innerHTML = '<option value="all">所有社群</option>' + joined.map((community) =>
      `<option value="${escapeHTML(community.id)}">${escapeHTML(community.name)}</option>`).join('');
    if ([...select.options].some((option) => option.value === selected)) select.value = selected;

    const eventCommunity = $('#eventCommunity');
    eventCommunity.innerHTML = joined.map((community) =>
      `<option value="${escapeHTML(community.id)}">${escapeHTML(community.name)}</option>`).join('');
    const hasJoined = joined.length > 0;
    eventCommunity.disabled = !hasJoined;
    $('#openEventDialog').disabled = !hasJoined;
    $('#openEventDialogSmall').disabled = !hasJoined;
  }

  function eventCard(event) {
    const community = getCommunity(event.communityId);
    const date = dateParts(event.startsAt);
    const intent = event.intent || '';
    const intentText = intent === 'going' ? '你已標記「想去」' : intent === 'together' ? '你正在找人同行' : '尚未回應';
    const isSample = event.sample ? '<span class="event-tag">示範資料</span>' : '<span class="event-tag event-tag-created">社群計畫</span>';
    const removeButton = event.localCreated ? `<button class="delete-event" type="button" data-delete-event="${escapeHTML(event.id)}" aria-label="刪除 ${escapeHTML(event.title)}">刪除</button>` : '';
    return `<article class="event-card">
      <div class="event-topline"><span class="event-community"><span class="community-dot"></span>${escapeHTML(community?.name || '未分類社群')}</span>${isSample}</div>
      <div class="event-main"><div class="date-block" aria-label="${escapeHTML(date.full)}"><span class="date-month">${escapeHTML(date.month)}</span><span class="date-day">${escapeHTML(date.day)}</span></div>
        <div class="event-copy"><h3>${escapeHTML(event.title)}</h3>
          <div class="event-meta"><span><span aria-hidden="true">◷</span>${escapeHTML(date.full)}・${escapeHTML(date.time)}</span><span><span aria-hidden="true">⌖</span>${escapeHTML(event.location || '地點待確認')}</span></div>
          ${event.description ? `<p class="event-description">${escapeHTML(event.description)}</p>` : ''}
        </div>
      </div>
      <hr class="event-divider">
      <div class="event-bottom"><span class="intent-note ${intent ? 'has-intent' : ''}">${escapeHTML(intentText)}</span>
        <div class="intent-actions"><button class="intent-button ${intent === 'going' ? 'is-on' : ''}" type="button" data-intent="going" data-event-id="${escapeHTML(event.id)}" aria-pressed="${intent === 'going'}">${intent === 'going' ? '✓ 想去' : '我想去'}</button><button class="intent-button is-together ${intent === 'together' ? 'is-on' : ''}" type="button" data-intent="together" data-event-id="${escapeHTML(event.id)}" aria-pressed="${intent === 'together'}">${intent === 'together' ? '✓ 同行' : '找人同行'}</button>${removeButton}</div>
      </div>
    </article>`;
  }

  function renderEvents() {
    const selectedCommunity = $('#communityFilter').value;
    let events = upcomingEvents();
    if (activeFilter === 'mine') events = events.filter((event) => event.intent);
    if (selectedCommunity !== 'all') events = events.filter((event) => event.communityId === selectedCommunity);
    $('#eventCount').textContent = `${events.length} 個計畫`;
    const list = $('#eventList');
    if (!events.length) {
      list.innerHTML = `<div class="empty-state"><span class="empty-icon" aria-hidden="true">✳</span><h3>${activeFilter === 'mine' ? '你還沒有回應任何計畫' : '這裡還沒有即將到來的計畫'}</h3><p>${activeFilter === 'mine' ? '看到有興趣的活動，先按「我想去」或「找人同行」。' : '先建立一個小計畫，邀請社群裡的人一起參與。'}</p><button class="button button-secondary" type="button" id="emptyCreateButton">建立第一個計畫 <span aria-hidden="true">→</span></button></div>`;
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
    $('#communityCount').textContent = `${joined.length} 個已加入 · ${discover.length} 個可探索`;
    $('#communityList').innerHTML = ordered.map((community, index) => `<article class="community-card ${community.joined ? 'is-joined' : ''}">
      <div class="community-card-top"><span class="community-icon" aria-hidden="true">${['✳', '⌁', '◒', '◇'][index % 4]}</span><span class="community-topic">${escapeHTML(community.topic || '興趣社群')}</span></div>
      <h3>${escapeHTML(community.name)}</h3><p>${escapeHTML(community.description || '為這個社群寫一段簡介，讓新成員知道可以一起做什麼。')}</p>
      <span class="community-details">⌖ ${escapeHTML(community.city || '地點未設定')} · ${community.sample ? '示範社群' : '本機建立'}</span>
      <button class="button ${community.joined ? 'is-joined' : 'button-secondary'}" type="button" data-community-id="${escapeHTML(community.id)}" data-joined="${community.joined}">${community.joined ? '✓ 已加入' : '加入社群'}</button>
    </article>`).join('');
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
    showToast(event.intent ? (intent === 'going' ? '已記下你的想去意願。' : '已記下你想找人同行。') : '已取消這個回應。');
  }

  function toggleCommunity(id) {
    const community = getCommunity(id);
    if (!community) return;
    community.joined = !community.joined;
    saveState();
    render();
    showToast(community.joined ? `已加入「${community.name}」。` : `已離開「${community.name}」。`);
  }

  function deleteEvent(id) {
    const event = state.events.find((item) => item.id === id);
    if (!event || !event.localCreated) return;
    state.events = state.events.filter((item) => item.id !== id);
    saveState();
    render();
    showToast('計畫已從這台裝置移除。');
  }

  function openEventDialog() {
    const dialog = $('#eventDialog');
    if (!state.communities.some((community) => community.joined)) {
      showToast('先加入或建立一個社群，再新增計畫。');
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
        showToast('請選擇未來的日期與時間。');
        return;
      }
      state.events.push({
        id: `plan-${crypto.randomUUID ? crypto.randomUUID() : `${Date.now()}-${Math.random().toString(16).slice(2)}`}`,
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
      showToast('計畫已建立，資料只保存在這台裝置。');
    });

    $('#communityForm').addEventListener('submit', (event) => {
      event.preventDefault();
      const form = new FormData(event.currentTarget);
      const name = String(form.get('name')).trim();
      if (!name) return;
      state.communities.unshift({
        id: `circle-${crypto.randomUUID ? crypto.randomUUID() : `${Date.now()}-${Math.random().toString(16).slice(2)}`}`,
        name,
        city: String(form.get('city')).trim(),
        topic: String(form.get('topic')).trim() || '興趣社群',
        description: String(form.get('description')).trim(),
        joined: true,
        localCreated: true,
      });
      saveState();
      event.currentTarget.reset();
      $('#communityCity').value = '胡志明市';
      $('#communityDialog').close();
      render();
      showToast(`「${name}」已建立。`);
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

  bindEvents();
  refreshExpiredSamples();
  render();
})();
