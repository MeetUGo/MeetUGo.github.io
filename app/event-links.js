((root, factory) => {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  if (root) root.MeetUGoEventLinks = api;
})(typeof window !== 'undefined' ? window : globalThis, () => {
  const TRACKING_PARAMETERS = new Set([
    'fbclid', 'gclid', 'dclid', 'msclkid', 'igshid', 'mc_cid', 'mc_eid', 'ref_src', '_ga', '_gl',
  ]);

  function normalizeEventUrl(value) {
    const input = String(value || '').trim();
    let url;
    try {
      url = new URL(input);
    } catch (_) {
      return null;
    }
    if (!['http:', 'https:'].includes(url.protocol) || !url.hostname || url.username || url.password) return null;

    const hostname = url.hostname.toLowerCase().replace(/^www\./, '');
    // URL.port already removes the default port for the original scheme; keep
    // non-default ports instead of merging unrelated endpoints by accident.
    const port = url.port ? `:${url.port}` : '';
    const pathname = url.pathname === '/' ? '/' : (url.pathname.replace(/\/+$/, '') || '/');
    const beforeFragment = input.split('#', 1)[0];
    const queryOffset = beforeFragment.indexOf('?');
    const rawQuery = queryOffset < 0 ? '' : beforeFragment.slice(queryOffset + 1);
    const query = rawQuery.split('&').filter((pair) => {
      if (!pair) return false;
      const key = pair.split('=', 1)[0].toLowerCase();
      return !key.startsWith('utm_') && !TRACKING_PARAMETERS.has(key);
    }).sort();

    return `https://${hostname}${port}${pathname}${query.length ? `?${query.join('&')}` : ''}`;
  }

  return Object.freeze({ normalizeEventUrl });
});
