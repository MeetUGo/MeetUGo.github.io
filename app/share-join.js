(() => {
  const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
  const JOIN_TYPES = new Set(['activity', 'companion']);

  function normalizeTarget(type, id) {
    if (!JOIN_TYPES.has(type) || !UUID_PATTERN.test(String(id || ''))) return null;
    return Object.freeze({ type, id: String(id).toLowerCase() });
  }

  function fromSearch(search = '') {
    const params = search instanceof URLSearchParams
      ? search
      : new URLSearchParams(String(search).replace(/^\?/, ''));
    const types = params.getAll('join_type');
    const ids = params.getAll('join_id');
    if (types.length !== 1 || ids.length !== 1) return null;
    return normalizeTarget(types[0], ids[0]);
  }

  function appJoinUrl(origin, type, id) {
    const target = normalizeTarget(type, id);
    if (!target) return '';
    const url = new URL('/', origin);
    url.searchParams.set('join_type', target.type);
    url.searchParams.set('join_id', target.id);
    return url.toString();
  }

  function copyTargetToUrl(search, redirectUrl) {
    const target = fromSearch(search);
    if (!target || !redirectUrl?.searchParams) return null;
    redirectUrl.searchParams.set('join_type', target.type);
    redirectUrl.searchParams.set('join_id', target.id);
    return target;
  }

  function canJoinPublicEvent(event, target, community = null) {
    const normalizedTarget = normalizeTarget(target?.type, target?.id);
    if (!normalizedTarget || !event || !event.cloud || event.sample || event.personal || event.friendPlan
      || event.status !== 'published' || event.publicShareable !== true
      || String(event.id || '').toLowerCase() !== normalizedTarget.id) return false;

    if (normalizedTarget.type === 'companion') return event.companionActivity === true;
    return event.companionActivity !== true
      && Boolean(event.communityId)
      && community?.cloud === true
      && String(community.id || '').toLowerCase() === String(event.communityId).toLowerCase()
      && community.visibility === 'public'
      && community.status === 'active';
  }

  async function savePublicResponse({ event, target, community = null, userId, backend }) {
    if (!canJoinPublicEvent(event, target, community)) {
      throw new Error('This public plan is no longer available.');
    }
    if (!userId || !backend) throw new Error('Sign in is required to save a response.');

    // Joining from a public share page is an explicit response, but it does not
    // opt the member into sharing their profile or personal plan with others.
    // Preserve an existing response's visibility preference when changing it.
    const companionVisible = event.intent ? event.companionVisible !== false : false;
    if (target.type === 'activity') {
      if (!community.joined) {
        try {
          await backend.joinCommunity(community.id, userId);
        } catch (error) {
          // A second tab may already have joined this same public community.
          if (error?.code !== '23505') throw error;
        }
      }
      await backend.saveRsvp(event.id, userId, 'going', companionVisible);
    } else {
      await backend.saveCompanionRsvp(event.id, userId, 'going', companionVisible);
    }
    return { companionVisible };
  }

  const api = Object.freeze({
    UUID_PATTERN,
    normalizeTarget,
    fromSearch,
    appJoinUrl,
    copyTargetToUrl,
    canJoinPublicEvent,
    savePublicResponse,
  });
  if (typeof window !== 'undefined') window.MeetUGoShareJoin = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})();
