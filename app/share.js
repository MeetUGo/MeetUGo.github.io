(() => {
  const config = window.MeetUGoSupabaseConfig || {};
  const i18n = window.MeetUGoI18n;
  const copy = window.MeetUGoSocialCopy;
  const shareJoin = window.MeetUGoShareJoin;
  const activityRegistration = window.MeetUGoActivityRegistration;
  const shareUrls = window.MeetUGoShareUrls;
  const languageSelect = document.querySelector('#shareLanguage');
  const backLink = document.querySelector('#shareBackLink');
  let state = document.querySelector('#shareState');
  let language = i18n?.initial?.() || 'en';
  let client = null;
  let loadedPlan = null;
  let planUnavailable = false;

  function t(key) { return copy?.t(language, key) || key; }

  backLink?.addEventListener('click', (event) => {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey
      || window.history.length <= 1) return;
    event.preventDefault();
    window.history.back();
  });

  function setLanguage(nextLanguage) {
    language = copy?.normalize(nextLanguage) || 'en';
    if (i18n?.save) i18n.save(language);
    document.documentElement.lang = language === 'zh' ? 'zh-Hant' : language;
    if (languageSelect) languageSelect.value = language;
    copy?.apply(document, language);
    if (loadedPlan) renderPlan(loadedPlan.row, loadedPlan.type, loadedPlan.shareToken);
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

  function mapLinks(row) {
    const getMapLinks = window.MeetUGoPlanDetail?.mapLinks;
    if (typeof getMapLinks !== 'function') return { mapUrl: '', embedUrl: '' };
    return getMapLinks(row.latitude, row.longitude, String(row.location || '').trim());
  }

  function renderPlan(row, type, shareToken = '') {
    loadedPlan = { row, type, shareToken };
    planUnavailable = false;
    const linkOnlyActivity = type === 'activity' && row.visibility === 'link' && Boolean(shareToken);
    const canonicalShareUrl = shareUrls?.canonicalUrl(window.MeetUGoSiteUrl.appOrigin(), {
      type, id: row.id, shareCode: row.share_code, shareToken,
    });
    if (canonicalShareUrl) {
      const canonicalTarget = new URL(canonicalShareUrl);
      if (canonicalTarget.origin === window.location.origin
        && window.location.pathname + window.location.search !== canonicalTarget.pathname) {
        window.history.replaceState({}, '', canonicalTarget.pathname);
      }
    }
    const card = document.createElement('article');
    card.className = 'share-card';
    const community = type === 'activity' ? row.community?.name || row.community_name || '' : '';
    const contextLabel = linkOnlyActivity ? t('sharePrivateHeading')
      : community ? `${t('publicCommunity')}: ${community}` : '';
    if (contextLabel) {
      const label = document.createElement('p');
      label.className = 'share-community-label';
      label.textContent = contextLabel;
      card.append(label);
    }
    const heading = document.createElement('h1');
    heading.textContent = row.title || t('shareHeading');
    card.append(heading);

    const meta = document.createElement('dl');
    meta.className = 'share-meta';
    meta.append(makeRow(t('eventType'), type === 'companion' ? t('companionActivity') : t('communityActivity')));
    if (type === 'companion' && row.is_platform_collected === true) {
      meta.append(makeRow(t('activitySource'), t('platformCollectedTag')));
    }
    meta.append(makeRow(t('eventWhen'), formatSchedule(row)));
    meta.append(makeRow(t('eventWhere'), String(row.location || '').trim() || t('noLocation')));
    card.append(meta);

    const map = mapLinks(row);
    if (map.embedUrl) {
      const locationMap = document.createElement('section');
      locationMap.className = 'share-location-map';
      const mapHeading = document.createElement('h2');
      mapHeading.textContent = t('mapHeading');
      locationMap.append(mapHeading);

      if (map.embedUrl) {
        const frame = document.createElement('iframe');
        frame.className = 'share-map-frame';
        frame.src = map.embedUrl;
        frame.title = `${t('mapHeading')} · ${row.title || t('shareHeading')}`;
        frame.loading = 'lazy';
        // OSM needs a Referer for map tiles; strict-origin hides plan IDs and share tokens.
        frame.referrerPolicy = 'strict-origin-when-cross-origin';
        frame.setAttribute('allowfullscreen', '');
        locationMap.append(frame);
      }
      if (map.mapUrl) {
        const mapLink = document.createElement('a');
        mapLink.className = 'share-map-link';
        mapLink.href = map.mapUrl;
        mapLink.target = '_blank';
        mapLink.rel = 'noopener noreferrer';
        mapLink.textContent = t('mapLink');
        locationMap.append(mapLink);
      }
      if (map.embedUrl) {
        const credit = document.createElement('p');
        credit.className = 'share-map-credit';
        const creditLink = document.createElement('a');
        creditLink.href = 'https://www.openstreetmap.org/copyright';
        creditLink.target = '_blank';
        creditLink.rel = 'noopener noreferrer';
        creditLink.textContent = t('mapCredit');
        credit.append(creditLink);
        locationMap.append(credit);
      }
      card.append(locationMap);
    }
    if (row.description) {
      const description = document.createElement('p');
      description.className = 'share-description';
      description.textContent = row.description;
      card.append(description);
    }

    const joinNotice = document.createElement('p');
    joinNotice.className = 'share-join-notice';
    joinNotice.textContent = type === 'activity'
      ? t(linkOnlyActivity ? 'sharePrivateRegistrationNotice' : 'shareCommunityRegistrationNotice')
      : t('shareJoinNotice');
    card.append(joinNotice);
    const appOrigin = window.MeetUGoSiteUrl.appOrigin();
    const joinUrl = type === 'activity'
      ? activityRegistration?.appRegistrationUrl(appOrigin, row.id, shareToken) || ''
      : shareJoin?.appJoinUrl(appOrigin, type, row.id) || '';
    if (joinUrl) {
      const joinLink = document.createElement('a');
      joinLink.className = 'button button-primary share-join-action';
      joinLink.href = joinUrl;
      joinLink.textContent = t(type === 'activity' ? 'shareRegisterCta' : 'shareJoinCta');
      card.append(joinLink);
    }
    const note = document.createElement('p');
    note.className = 'share-disclaimer';
    note.textContent = type === 'activity' ? t('shareActivityNoLogin') : t('shareNoLogin');
    card.append(note);
    state.replaceWith(card);
    state = card;
    document.title = `${row.title || t('shareHeading')} · MeetUGo`;
    const descriptionKey = linkOnlyActivity ? 'sharePrivateRegistrationNotice'
      : type === 'activity' ? 'shareActivityNoLogin' : 'shareNoLogin';
    document.querySelector('meta[name="description"]')?.setAttribute('content', `${row.title || 'MeetUGo plan'} · ${t(descriptionKey)}`);
  }

  async function load() {
    const target = shareUrls?.fromLocation(window.location.pathname, window.location.search);
    if (!target) {
      renderUnavailable();
      return;
    }
    const { type, id, shareCode, shareToken } = target;
    try {
      const sdk = await import('https://esm.sh/@supabase/supabase-js@2.120.1?bundle');
      if (!config.url || !config.publishableKey || typeof sdk.createClient !== 'function') throw new Error('Share service unavailable');
      client = sdk.createClient(config.url, config.publishableKey, {
        auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
      });
      if (type === 'activity' && shareToken) {
        const { data, error } = await client.rpc('get_link_shared_activity', { p_share_token: shareToken });
        if (error) throw error;
        let row = data;
        if (typeof row === 'string') {
          try { row = JSON.parse(row); } catch (_) { row = null; }
        }
        if (!row || typeof row !== 'object' || Array.isArray(row)
          || (id && String(row.id || '').toLowerCase() !== id)
          || row.status !== 'published' || row.visibility !== 'link') {
          renderUnavailable();
          return;
        }
        renderPlan(row, type, shareToken);
        return;
      }

      let query;
      if (type === 'activity') {
        query = client.from('plans')
          .select('id,share_code,title,starts_at,ends_at,time_zone,location,latitude,longitude,description,status,visibility,community:communities!inner(name,visibility,status)');
        query = shareCode ? query.eq('share_code', shareCode) : query.eq('id', id);
        query = query.eq('status', 'published')
          .eq('visibility', 'public')
          .eq('community.visibility', 'public')
          .eq('community.status', 'active');
      } else {
        query = client.from('companion_plans')
          .select('id,share_code,title,starts_at,ends_at,time_zone,location,latitude,longitude,description,status,is_platform_collected');
        query = shareCode ? query.eq('share_code', shareCode) : query.eq('id', id);
        query = query.eq('status', 'published');
      }
      const { data, error } = await query.maybeSingle();
      if (error || !data) {
        renderUnavailable();
        return;
      }
      renderPlan(data, type);
    } catch (error) {
      console.warn('Shared activity could not be loaded.', error);
      renderUnavailable();
    }
  }

  if (languageSelect) {
    setLanguage(language);
    languageSelect.addEventListener('change', () => setLanguage(languageSelect.value));
  }
  load();
})();
