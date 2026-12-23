(() => {
  const config = window.MeetUGoSupabaseConfig || {};
  const i18n = window.MeetUGoI18n;
  const copy = window.MeetUGoSocialCopy;
  const shareJoin = window.MeetUGoShareJoin;
  const languageSelect = document.querySelector('#shareLanguage');
  let state = document.querySelector('#shareState');
  let language = i18n?.initial?.() || 'en';
  let client = null;
  let loadedPlan = null;
  let planUnavailable = false;

  function t(key) { return copy?.t(language, key) || key; }

  function setLanguage(nextLanguage) {
    language = copy?.normalize(nextLanguage) || 'en';
    if (i18n?.save) i18n.save(language);
    document.documentElement.lang = language === 'zh' ? 'zh-Hant' : language;
    if (languageSelect) languageSelect.value = language;
    copy?.apply(document, language);
    if (loadedPlan) renderPlan(loadedPlan.row, loadedPlan.type);
    else if (planUnavailable) renderUnavailable();
  }

  function renderUnavailable() {
    loadedPlan = null;
    planUnavailable = true;
    const section = document.createElement('div');
    section.className = 'share-state';
    const heading = document.createElement('h1');
    heading.textContent = t('shareInvalidTitle');
    const message = document.createElement('p');
    message.textContent = t('shareInvalid');
    section.append(heading, message);
    state.replaceChildren(section);
  }

  function makeRow(label, value) {
    const row = document.createElement('div');
    const term = document.createElement('dt');
    const description = document.createElement('dd');
    term.textContent = label;
    description.textContent = value;
    row.append(term, description);
    return row;
  }

  function formatSchedule(row) {
    const zone = row.time_zone || 'UTC';
    try {
      const formatter = new Intl.DateTimeFormat(i18n?.locales?.[language] || 'en-US', {
        dateStyle: 'full', timeStyle: 'short', timeZone: zone,
      });
      const start = formatter.format(new Date(row.starts_at));
      if (!row.ends_at) return start;
      return `${start} – ${formatter.format(new Date(row.ends_at))} (${zone})`;
    } catch (_) {
      return `${new Date(row.starts_at).toISOString()} (${zone})`;
    }
  }

  function mapUrl(row) {
    if (row.latitude === null || row.latitude === undefined || String(row.latitude).trim() === ''
      || row.longitude === null || row.longitude === undefined || String(row.longitude).trim() === '') return '';
    const latitude = Number(row.latitude);
    const longitude = Number(row.longitude);
    if (!Number.isFinite(latitude) || !Number.isFinite(longitude)
      || latitude < -90 || latitude > 90 || longitude < -180 || longitude > 180) return '';
    return `https://www.openstreetmap.org/?mlat=${encodeURIComponent(latitude)}&mlon=${encodeURIComponent(longitude)}#map=17/${encodeURIComponent(latitude)}/${encodeURIComponent(longitude)}`;
  }

  function renderPlan(row, type) {
    loadedPlan = { row, type };
    planUnavailable = false;
    const card = document.createElement('article');
    card.className = 'share-card';
    const community = type === 'activity' ? row.community?.name : '';
    if (community) {
      const label = document.createElement('p');
      label.className = 'share-community-label';
      label.textContent = `${t('publicCommunity')}: ${community}`;
      card.append(label);
    }
    const heading = document.createElement('h1');
    heading.textContent = row.title || t('shareHeading');
    card.append(heading);

    const meta = document.createElement('dl');
    meta.className = 'share-meta';
    meta.append(makeRow(t('eventType'), type === 'companion' ? t('companionActivity') : t('communityActivity')));
    meta.append(makeRow(t('eventWhen'), formatSchedule(row)));
    meta.append(makeRow(t('eventWhere'), String(row.location || '').trim() || t('noLocation')));
    card.append(meta);

    const locationLink = mapUrl(row);
    if (locationLink) {
      const map = document.createElement('a');
      map.className = 'share-map-link';
      map.href = locationLink;
      map.target = '_blank';
      map.rel = 'noopener noreferrer';
      map.textContent = t('mapLink');
      card.append(map);
    }
    if (row.description) {
      const description = document.createElement('p');
      description.className = 'share-description';
      description.textContent = row.description;
      card.append(description);
    }

    const joinNotice = document.createElement('p');
    joinNotice.className = 'share-join-notice';
    joinNotice.textContent = t(type === 'activity' ? 'shareCommunityJoinNotice' : 'shareJoinNotice');
    card.append(joinNotice);
    const joinUrl = shareJoin?.appJoinUrl(window.location.origin, type, row.id) || '';
    if (joinUrl) {
      const joinLink = document.createElement('a');
      joinLink.className = 'button button-primary share-join-action';
      joinLink.href = joinUrl;
      joinLink.textContent = t('shareJoinCta');
      card.append(joinLink);
    }
    const note = document.createElement('p');
    note.className = 'share-disclaimer';
    note.textContent = t('shareNoLogin');
    card.append(note);
    state.replaceWith(card);
    state = card;
    document.title = `${row.title || t('shareHeading')} · MeetUGo`;
    document.querySelector('meta[name="description"]')?.setAttribute('content', `${row.title || 'MeetUGo plan'} · ${t('shareNoLogin')}`);
  }

  async function load() {
    const params = new URLSearchParams(window.location.search);
    const type = params.get('type');
    const id = params.get('id');
    if (!['activity', 'companion'].includes(type) || !/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(id || '')) {
      renderUnavailable();
      return;
    }
    try {
      const sdk = await import('https://esm.sh/@supabase/supabase-js@2.120.1?bundle');
      if (!config.url || !config.publishableKey || typeof sdk.createClient !== 'function') throw new Error('Share service unavailable');
      client = sdk.createClient(config.url, config.publishableKey, {
        auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
      });
      let query;
      if (type === 'activity') {
        query = client.from('plans')
          .select('id,title,starts_at,ends_at,time_zone,location,latitude,longitude,description,status,community:communities!inner(name,visibility,status)')
          .eq('id', id)
          .eq('status', 'published')
          .eq('community.visibility', 'public')
          .eq('community.status', 'active');
      } else {
        query = client.from('companion_plans')
          .select('id,title,starts_at,ends_at,time_zone,location,latitude,longitude,description,status')
          .eq('id', id)
          .eq('status', 'published');
      }
      const { data, error } = await query.maybeSingle();
      if (error || !data) {
        renderUnavailable();
        return;
      }
      renderPlan(data, type);
    } catch (_) {
      renderUnavailable();
    }
  }

  if (languageSelect) {
    setLanguage(language);
    languageSelect.addEventListener('change', () => setLanguage(languageSelect.value));
  }
  load();
})();
