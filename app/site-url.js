(() => {
  const canonicalOrigin = 'https://meetugo.com';
  const productionHosts = new Set([
    'meetugo.com',
    'www.meetugo.com',
    'meetugo.vercel.app',
    'meetugo-site.vercel.app',
  ]);

  function appOrigin(location = window.location) {
    const hostname = String(location?.hostname || '').toLowerCase();
    return productionHosts.has(hostname) ? canonicalOrigin : location?.origin || '';
  }

  window.MeetUGoSiteUrl = Object.freeze({ appOrigin });
})();
