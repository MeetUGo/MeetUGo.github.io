(() => {
  const supported = ['en', 'zh', 'vi'];
  const tags = { en: 'en', zh: 'zh-Hant', vi: 'vi' };
  const locales = { en: 'en-US', zh: 'zh-TW', vi: 'vi-VN' };
  const labels = { en: 'English', zh: '繁體中文', vi: 'Tiếng Việt' };
  const PREFERENCE_KEY = 'meetugo-language-choice';

  function normalize(value) {
    const language = String(value || '').trim().toLowerCase().split(/[-_]/)[0];
    return supported.includes(language) ? language : null;
  }

  function detect() {
    const preferences = [
      ...(Array.isArray(navigator.languages) ? navigator.languages : []),
      navigator.language,
    ];
    for (const preference of preferences) {
      const language = normalize(preference);
      if (language) return language;
    }
    return 'en';
  }

  function initial() {
    const queryLanguage = normalize(new URLSearchParams(location.search).get('lang'));
    if (queryLanguage) return queryLanguage;
    try {
      const savedLanguage = normalize(localStorage.getItem(PREFERENCE_KEY));
      if (savedLanguage) return savedLanguage;
      // Older site versions wrote zh on every visit, even when no one changed it.
      // Keep an older explicit English choice, but let device detection replace that default zh.
      const legacyLanguage = normalize(localStorage.getItem('meetugo-language'));
      if (legacyLanguage && legacyLanguage !== 'zh') return legacyLanguage;
    } catch (_) { /* Language preference is optional. */ }
    return detect();
  }

  function save(language) {
    const normalized = normalize(language) || 'en';
    try { localStorage.setItem(PREFERENCE_KEY, normalized); } catch (_) { /* Language preference is optional. */ }
    return normalized;
  }

  window.MeetUGoI18n = Object.freeze({
    supported,
    tags,
    locales,
    labels,
    normalize,
    detect,
    initial,
    save,
  });
})();
