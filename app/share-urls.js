(() => {
  const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
  const SHORT_UUID_PATTERN = /^[A-Za-z0-9_-]{22}$/;
  const SHARE_CODE_PATTERN = /^[A-Za-z0-9_-]{10}$/;
  const BASE64URL = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';
  const PATH_TYPES = Object.freeze({ a: 'activity', c: 'companion' });

  function normalizeUuid(value) {
    const id = String(value || '').trim();
    return UUID_PATTERN.test(id) ? id.toLowerCase() : '';
  }

  function normalizeShareCode(value) {
    const code = String(value || '');
    return SHARE_CODE_PATTERN.test(code) ? code : '';
  }

  function encodeUuid(value) {
    const uuid = normalizeUuid(value);
    if (!uuid) return '';
    const hex = uuid.replaceAll('-', '');
    let buffer = 0;
    let bitCount = 0;
    let encoded = '';
    for (let index = 0; index < hex.length; index += 2) {
      buffer = (buffer << 8) | Number.parseInt(hex.slice(index, index + 2), 16);
      bitCount += 8;
      while (bitCount >= 6) {
        bitCount -= 6;
        encoded += BASE64URL[(buffer >> bitCount) & 63];
        buffer &= (1 << bitCount) - 1;
      }
    }
    if (bitCount > 0) encoded += BASE64URL[(buffer << (6 - bitCount)) & 63];
    return encoded;
  }

  function decodeUuid(value) {
    const encoded = String(value || '');
    if (!SHORT_UUID_PATTERN.test(encoded)) return '';
    const bytes = [];
    let buffer = 0;
    let bitCount = 0;
    for (const character of encoded) {
      const digit = BASE64URL.indexOf(character);
      if (digit < 0) return '';
      buffer = (buffer << 6) | digit;
      bitCount += 6;
      if (bitCount >= 8) {
        bitCount -= 8;
        bytes.push((buffer >> bitCount) & 255);
        buffer &= (1 << bitCount) - 1;
      }
    }
    // A 128-bit UUID occupies 22 base64url characters; the last four bits are padding.
    if (bytes.length !== 16 || bitCount !== 4 || buffer !== 0) return '';
    const hex = bytes.map((byte) => byte.toString(16).padStart(2, '0')).join('');
    const uuid = `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
    return normalizeUuid(uuid);
  }

  function fromLocation(pathname, search = '') {
    const path = String(pathname || '');
    const route = path.match(/^\/(a|c|s)\/([A-Za-z0-9_-]+)\/?$/);
    if (route) {
      const [, prefix, value] = route;
      if (prefix !== 's' && SHARE_CODE_PATTERN.test(value)) {
        return Object.freeze({ type: PATH_TYPES[prefix], id: '', shareCode: value, shareToken: '' });
      }
      const id = decodeUuid(value);
      if (!id) return null;
      if (prefix === 's') return Object.freeze({ type: 'activity', id: '', shareCode: '', shareToken: id });
      // Keep previously issued reversible UUID paths resolving while they age out.
      return Object.freeze({ type: PATH_TYPES[prefix], id, shareCode: '', shareToken: '' });
    }
    // A malformed short route should not fall back to query params and accidentally
    // resolve a different target.
    if (/^\/(?:a|c|s)(?:\/|$)/.test(path)) return null;

    const params = search instanceof URLSearchParams
      ? search
      : new URLSearchParams(String(search || '').replace(/^\?/, ''));
    const types = params.getAll('type');
    const ids = params.getAll('id');
    const tokens = params.getAll('token');
    const type = types.length === 1 ? types[0] : '';
    const id = ids.length === 1 ? normalizeUuid(ids[0]) : '';
    const shareToken = tokens.length === 1 ? normalizeUuid(tokens[0]) : '';
    if (!['activity', 'companion'].includes(type) || !id
      || tokens.length > 1 || (tokens.length === 1 && !shareToken)
      || (type === 'companion' && tokens.length > 0)) return null;
    return Object.freeze({ type, id, shareCode: '', shareToken });
  }

  function publicShareUrl(origin, type, shareCode) {
    const code = normalizeShareCode(shareCode);
    const prefix = type === 'activity' ? 'a' : type === 'companion' ? 'c' : '';
    if (!code || !prefix) return '';
    try {
      return new URL(`/${prefix}/${code}`, origin).toString();
    } catch (_) {
      return '';
    }
  }

  function privateShareUrl(origin, token) {
    const uuid = encodeUuid(token);
    if (!uuid) return '';
    try {
      return new URL(`/s/${uuid}`, origin).toString();
    } catch (_) {
      return '';
    }
  }

  function canonicalUrl(origin, target) {
    if (!target || typeof target !== 'object') return '';
    if (target.shareToken) {
      return target.type === 'activity' ? privateShareUrl(origin, target.shareToken) : '';
    }
    return publicShareUrl(origin, target.type, target.shareCode);
  }

  const api = Object.freeze({
    UUID_PATTERN,
    SHORT_UUID_PATTERN,
    SHARE_CODE_PATTERN,
    normalizeUuid,
    normalizeShareCode,
    encodeUuid,
    decodeUuid,
    fromLocation,
    publicShareUrl,
    privateShareUrl,
    canonicalUrl,
  });
  if (typeof window !== 'undefined') window.MeetUGoShareUrls = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})();
