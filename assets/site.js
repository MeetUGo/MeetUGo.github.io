(() => {
  const toggle = document.getElementById('languageToggle');
  const params = new URLSearchParams(window.location.search);
  let storedLanguage = 'zh';
  try { storedLanguage = localStorage.getItem('meetugo-language') || 'zh'; } catch (_) { /* optional preference */ }
  let language = params.get('lang') === 'en' ? 'en' : storedLanguage;

  function applyLanguage(nextLanguage) {
    language = nextLanguage === 'en' ? 'en' : 'zh';
    document.documentElement.lang = language === 'en' ? 'en' : 'zh-Hant';
    document.querySelectorAll('[data-en][data-zh]').forEach((node) => {
      node.textContent = node.dataset[language];
    });
    document.querySelectorAll('[data-en-src][data-zh-src]').forEach((node) => {
      node.setAttribute('src', node.dataset[`${language}Src`]);
    });
    document.querySelectorAll('[data-en-alt][data-zh-alt]').forEach((node) => {
      node.setAttribute('alt', node.dataset[`${language}Alt`]);
    });
    document.querySelectorAll('[data-en-href][data-zh-href]').forEach((node) => {
      node.setAttribute('href', node.dataset[`${language}Href`]);
    });
    if (toggle) {
      toggle.textContent = language === 'en' ? '繁中' : 'EN';
      toggle.setAttribute('aria-label', language === 'en' ? '切換為繁體中文' : 'Switch to English');
    }
    try { localStorage.setItem('meetugo-language', language); } catch (_) { /* optional preference */ }
  }

  if (toggle) toggle.addEventListener('click', () => applyLanguage(language === 'en' ? 'zh' : 'en'));
  applyLanguage(language);
})();
