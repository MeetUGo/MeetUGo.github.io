((root, factory) => {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  if (root) root.MeetUGoPlanDetail = api;
})(typeof window !== 'undefined' ? window : globalThis, () => {
  const MAX_PLAN_ID_LENGTH = 200;
  const WEB_MERCATOR_LIMIT = 85.05112878;

  function normalizePlanId(value) {
    if (typeof value !== 'string') return '';
    const planId = value.trim();
    return planId && planId.length <= MAX_PLAN_ID_LENGTH ? planId : '';
  }

  function planIdFromSearch(search) {
    const query = new URLSearchParams(String(search || '').replace(/^\?/, ''));
    if (!query.has('plan')) return null;
    const values = query.getAll('plan');
    return values.length === 1 ? normalizePlanId(values[0]) : '';
  }

  function planHref(currentUrl, planId) {
    const normalizedId = normalizePlanId(String(planId ?? ''));
    if (!normalizedId) return '';
    try {
      const url = new URL(String(currentUrl));
      url.searchParams.set('plan', normalizedId);
      ['view', 'community', 'activity', 'checkin_token'].forEach((key) => url.searchParams.delete(key));
      return `${url.pathname}${url.search}${url.hash}`;
    } catch (_) {
      return '';
    }
  }

  function findAccessiblePlan(events, planId) {
    const normalizedId = normalizePlanId(String(planId ?? ''));
    if (!normalizedId || !Array.isArray(events)) return null;
    return events.find((event) => event && String(event.id ?? '') === normalizedId) || null;
  }

  function mapCoordinates(latitude, longitude) {
    const rawLatitude = String(latitude ?? '').trim();
    const rawLongitude = String(longitude ?? '').trim();
    if (!rawLatitude || !rawLongitude) return null;
    const lat = Number(rawLatitude);
    const lon = Number(rawLongitude);
    if (!Number.isFinite(lat) || !Number.isFinite(lon) || lat < -90 || lat > 90 || lon < -180 || lon > 180) return null;
    // Treat Null Island as the legacy empty-coordinate sentinel, not a saved map pin.
    if (lat === 0 && lon === 0) return null;
    return { latitude: lat, longitude: lon };
  }

  function mapLinks(latitude, longitude, location = '') {
    const coordinates = mapCoordinates(latitude, longitude);
    const address = String(location ?? '').trim();
    if (coordinates) {
      const { latitude: lat, longitude: lon } = coordinates;
      const mapUrl = new URL('https://www.openstreetmap.org/');
      mapUrl.searchParams.set('mlat', String(lat));
      mapUrl.searchParams.set('mlon', String(lon));
      mapUrl.hash = `map=17/${lat}/${lon}`;

      const mapLatitude = Math.max(-WEB_MERCATOR_LIMIT, Math.min(WEB_MERCATOR_LIMIT, lat));
      const minLongitude = Math.max(-180, lon - 0.008);
      const maxLongitude = Math.min(180, lon + 0.008);
      const minLatitude = Math.max(-WEB_MERCATOR_LIMIT, mapLatitude - 0.005);
      const maxLatitude = Math.min(WEB_MERCATOR_LIMIT, mapLatitude + 0.005);
      const embedUrl = new URL('https://www.openstreetmap.org/export/embed.html');
      embedUrl.searchParams.set('bbox', [minLongitude, minLatitude, maxLongitude, maxLatitude].join(','));
      embedUrl.searchParams.set('layer', 'mapnik');
      embedUrl.searchParams.set('marker', `${lat},${lon}`);
      return { coordinates, mapUrl: mapUrl.toString(), embedUrl: embedUrl.toString() };
    }

    if (address) {
      const searchUrl = new URL('https://www.openstreetmap.org/search');
      searchUrl.searchParams.set('query', address);
      return { coordinates: null, mapUrl: searchUrl.toString(), embedUrl: '' };
    }
    return { coordinates: null, mapUrl: '', embedUrl: '' };
  }

  return Object.freeze({
    normalizePlanId,
    planIdFromSearch,
    planHref,
    findAccessiblePlan,
    mapCoordinates,
    mapLinks,
  });
});
