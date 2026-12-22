(() => {
  const DEFAULT_DURATION_MS = 2 * 60 * 60 * 1000;

  function timestamp(value) {
    const parsed = Date.parse(String(value || ''));
    return Number.isFinite(parsed) ? parsed : Number.NaN;
  }

  function defaultEndAt(startsAt) {
    const start = timestamp(startsAt);
    return Number.isFinite(start) ? new Date(start + DEFAULT_DURATION_MS).toISOString() : '';
  }

  function normalizeEndAt(startsAt, endsAt) {
    const start = timestamp(startsAt);
    if (!Number.isFinite(start)) return '';
    const end = timestamp(endsAt);
    return Number.isFinite(end) && end > start
      ? new Date(end).toISOString()
      : defaultEndAt(startsAt);
  }

  function isDefaultDuration(startsAt, endsAt) {
    const start = timestamp(startsAt);
    const end = timestamp(endsAt);
    return Number.isFinite(start) && Number.isFinite(end) && end - start === DEFAULT_DURATION_MS;
  }

  function isValidRange(startsAt, endsAt) {
    const start = timestamp(startsAt);
    const end = timestamp(endsAt);
    return Number.isFinite(start) && Number.isFinite(end) && end > start;
  }

  function defaultEndLocalDateTime(startLocal, timeZone, timeZoneApi = null) {
    const api = timeZoneApi || (typeof window !== 'undefined' ? window.MeetUGoTimeZones : null);
    if (!api || typeof api.localDateTimeToIso !== 'function' || typeof api.instantToLocalDateTime !== 'function') return '';
    const startsAt = api.localDateTimeToIso(startLocal, timeZone);
    const endsAt = defaultEndAt(startsAt);
    return endsAt ? api.instantToLocalDateTime(endsAt, timeZone) : '';
  }

  const api = Object.freeze({
    DEFAULT_DURATION_MS,
    defaultEndAt,
    normalizeEndAt,
    isDefaultDuration,
    isValidRange,
    defaultEndLocalDateTime,
  });
  if (typeof window !== 'undefined') window.MeetUGoPlanTimes = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})();
