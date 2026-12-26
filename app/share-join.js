(() => {
  const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
  // Community activities now use the formal registration flow. This route stays
  // available only for companion plans, which retain their existing RSVP model.
  const JOIN_TYPES = new Set(['companion']);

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

  function canJoinPublicEvent(event, target) {
    const normalizedTarget = normalizeTarget(target?.type, target?.id);
    if (!normalizedTarget || normalizedTarget.type !== 'companion' || !event || !event.cloud
      || event.sample || event.personal || event.friendPlan || event.status !== 'published'
      || event.publicShareable !== true || event.companionActivity !== true
      || String(event.id || '').toLowerCase() !== normalizedTarget.id) return false;
    return true;
  }

  async function savePublicResponse({ event, target, community = null, userId, backend }) {
    if (!canJoinPublicEvent(event, target, community)) {
      throw new Error('This public plan is no longer available.');
    }
    if (!userId || !backend) throw new Error('Sign in is required to save a response.');

    // Companion plans retain their interest RSVP. Community activities use the
    // formal registration RPC and never join a community as a side effect.
    const companionVisible = event.intent ? event.companionVisible !== false : false;
    await backend.saveCompanionRsvp(event.id, userId, 'going', companionVisible);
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
