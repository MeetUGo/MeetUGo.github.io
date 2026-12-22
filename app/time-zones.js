(() => {
  const FALLBACK_TIME_ZONES = [
    'Africa/Cairo', 'Africa/Johannesburg', 'America/Anchorage', 'America/Chicago',
    'America/Denver', 'America/Los_Angeles', 'America/Mexico_City', 'America/New_York',
    'America/Phoenix', 'America/Sao_Paulo', 'America/Toronto', 'Asia/Bangkok',
    'Asia/Dubai', 'Asia/Ho_Chi_Minh', 'Asia/Hong_Kong', 'Asia/Jakarta', 'Asia/Kolkata',
    'Asia/Seoul', 'Asia/Shanghai', 'Asia/Singapore', 'Asia/Taipei', 'Asia/Tokyo',
    'Australia/Melbourne', 'Australia/Sydney', 'Europe/Berlin', 'Europe/London',
    'Europe/Paris', 'Pacific/Auckland', 'UTC',
  ];

  function isValidTimeZone(value) {
    if (typeof value !== 'string' || !value.trim()) return false;
    try {
      new Intl.DateTimeFormat('en', { timeZone: value }).format(0);
      return true;
    } catch (_) {
      return false;
    }
  }

  function deviceTimeZone() {
    let detected = '';
    try { detected = Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch (_) { /* Use UTC below. */ }
    return isValidTimeZone(detected) ? detected : 'UTC';
  }

  async function networkTimeZone(fetcher = globalThis.fetch) {
    if (typeof fetcher !== 'function') return null;
    const controller = typeof AbortController === 'function' ? new AbortController() : null;
    const timeout = controller ? setTimeout(() => controller.abort(), 2500) : null;
    try {
      const response = await fetcher.call(globalThis, 'https://ipapi.co/timezone/', {
        method: 'GET',
        headers: { Accept: 'text/plain' },
        mode: 'cors',
        cache: 'no-store',
        credentials: 'omit',
        referrerPolicy: 'no-referrer',
        ...(controller ? { signal: controller.signal } : {}),
      });
      if (!response?.ok || typeof response.text !== 'function') return null;
      const zone = (await response.text()).trim();
      return isValidTimeZone(zone) ? zone : null;
    } catch (_) {
      return null;
    } finally {
      if (timeout !== null) clearTimeout(timeout);
    }
  }

  function supportedTimeZones() {
    let zones = FALLBACK_TIME_ZONES;
    try {
      if (typeof Intl.supportedValuesOf === 'function') {
        zones = Intl.supportedValuesOf('timeZone');
      }
    } catch (_) { /* Older browsers use the curated fallback list. */ }
    return [...new Set([...zones, 'UTC', deviceTimeZone()])]
      .filter(isValidTimeZone)
      .sort((a, b) => a.localeCompare(b));
  }

  function resolveTimeZone(value) {
    return isValidTimeZone(value) ? value : deviceTimeZone();
  }

  function utcMilliseconds(year, month, day, hour, minute) {
    const date = new Date(0);
    date.setUTCFullYear(year, month - 1, day);
    date.setUTCHours(hour, minute, 0, 0);
    return date.getTime();
  }

  function parseLocalDateTime(value) {
    const match = /^(\d{4,6})-(\d{2})-(\d{2})T(\d{2}):(\d{2})$/.exec(String(value || ''));
    if (!match) return null;
    const [, yearText, monthText, dayText, hourText, minuteText] = match;
    const parts = {
      year: Number(yearText),
      month: Number(monthText),
      day: Number(dayText),
      hour: Number(hourText),
      minute: Number(minuteText),
    };
    if (parts.month < 1 || parts.month > 12 || parts.day < 1 || parts.day > 31
      || parts.hour > 23 || parts.minute > 59) return null;
    const epoch = utcMilliseconds(parts.year, parts.month, parts.day, parts.hour, parts.minute);
    const normalized = new Date(epoch);
    if (normalized.getUTCFullYear() !== parts.year
      || normalized.getUTCMonth() + 1 !== parts.month
      || normalized.getUTCDate() !== parts.day) return null;
    return { ...parts, epoch };
  }

  function dateTimeFormatter(timeZone) {
    return new Intl.DateTimeFormat('en-US-u-ca-gregory-nu-latn', {
      timeZone,
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      hourCycle: 'h23',
    });
  }

  function localPartsAt(epoch, formatter) {
    const values = Object.fromEntries(formatter.formatToParts(new Date(epoch))
      .filter((part) => ['year', 'month', 'day', 'hour', 'minute'].includes(part.type))
      .map((part) => [part.type, Number(part.value)]));
    return values;
  }

  function sameLocalMinute(left, right) {
    return left.year === right.year && left.month === right.month && left.day === right.day
      && left.hour === right.hour && left.minute === right.minute;
  }

  function localDateTimeToIso(value, requestedTimeZone) {
    const local = parseLocalDateTime(value);
    if (!local) return null;
    const timeZone = resolveTimeZone(requestedTimeZone);
    const formatter = dateTimeFormatter(timeZone);
    const offsets = new Set();

    // Probe both sides of nearby transitions. A single offset-guess can choose
    // the later occurrence for half-hour DST changes, so test each discovered
    // offset and choose the earliest exact match. Gaps have no exact candidate.
    for (let hours = -48; hours <= 48; hours += 6) {
      const probe = local.epoch + hours * 60 * 60 * 1000;
      const rendered = localPartsAt(probe, formatter);
      const renderedAsUtc = utcMilliseconds(rendered.year, rendered.month, rendered.day, rendered.hour, rendered.minute);
      offsets.add(renderedAsUtc - probe);
    }

    const candidates = [...offsets]
      .map((offset) => local.epoch - offset)
      .filter((candidate) => sameLocalMinute(local, localPartsAt(candidate, formatter)))
      .sort((left, right) => left - right);
    return candidates.length ? new Date(candidates[0]).toISOString() : null;
  }

  function instantToLocalDateTime(value, requestedTimeZone) {
    const instant = new Date(value);
    if (Number.isNaN(instant.getTime())) return '';
    const timeZone = resolveTimeZone(requestedTimeZone);
    const parts = localPartsAt(instant.getTime(), dateTimeFormatter(timeZone));
    const pad = (number, width = 2) => String(number).padStart(width, '0');
    return `${pad(parts.year, 4)}-${pad(parts.month)}-${pad(parts.day)}T${pad(parts.hour)}:${pad(parts.minute)}`;
  }

  function timeZoneDisplayName(instant, requestedTimeZone) {
    const date = new Date(instant);
    const timeZone = resolveTimeZone(requestedTimeZone);
    let offset = '';
    try {
      offset = new Intl.DateTimeFormat('en-US', { timeZone, timeZoneName: 'shortOffset' })
        .formatToParts(date).find((part) => part.type === 'timeZoneName')?.value || '';
    } catch (_) {
      try {
        offset = new Intl.DateTimeFormat('en-US', { timeZone, timeZoneName: 'short' })
          .formatToParts(date).find((part) => part.type === 'timeZoneName')?.value || '';
      } catch (_) { /* The IANA zone identifier is still unambiguous. */ }
    }
    return offset ? `${timeZone} (${offset})` : timeZone;
  }

  function formatDateParts(value, requestedTimeZone, locale) {
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return null;
    const timeZone = resolveTimeZone(requestedTimeZone);
    const month = new Intl.DateTimeFormat(locale, { month: 'short', timeZone }).format(date);
    const day = new Intl.DateTimeFormat(locale, { day: '2-digit', timeZone }).format(date);
    const full = new Intl.DateTimeFormat(locale, { month: 'long', day: 'numeric', weekday: 'short', timeZone }).format(date);
    const time = new Intl.DateTimeFormat(locale, locale === 'en'
      ? { hour: 'numeric', minute: '2-digit', hour12: true, timeZone }
      : { hour: '2-digit', minute: '2-digit', hourCycle: 'h23', timeZone }).format(date);
    return { month, day, full, time, timeZone, timeZoneLabel: timeZoneDisplayName(date, timeZone) };
  }

  const api = Object.freeze({
    deviceTimeZone,
    networkTimeZone,
    supportedTimeZones,
    isValidTimeZone,
    resolveTimeZone,
    localDateTimeToIso,
    instantToLocalDateTime,
    timeZoneDisplayName,
    formatDateParts,
  });

  if (typeof window !== 'undefined') window.MeetUGoTimeZones = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})();
