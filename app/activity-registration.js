(() => {
  const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
  const FIELD_ID_PATTERN = /^[A-Za-z0-9_-]{8,64}$/;
  const FIELD_TYPES = new Set(['text', 'email', 'select', 'checkbox']);
  const MAX_FIELDS = 20;

  function paramsFrom(search) {
    if (search instanceof URLSearchParams) return search;
    return new URLSearchParams(String(search || '').replace(/^\?/, ''));
  }

  function fromSearch(search = '') {
    const params = paramsFrom(search);
    const types = params.getAll('register_type');
    const ids = params.getAll('register_id');
    const tokens = params.getAll('register_token');
    const hasTarget = types.length > 0 || ids.length > 0 || tokens.length > 0;
    if (!hasTarget) return null;
    const type = types.length === 1 ? types[0] : '';
    const activityId = ids.length === 1 ? ids[0].toLowerCase() : '';
    const shareToken = tokens.length === 1 ? tokens[0].toLowerCase() : '';
    const valid = type === 'activity'
      && UUID_PATTERN.test(activityId)
      && (tokens.length === 0 || (tokens.length === 1 && UUID_PATTERN.test(shareToken)));
    return Object.freeze({
      valid,
      type,
      activityId,
      shareToken: shareToken || '',
    });
  }

  function appRegistrationUrl(origin, activityId, shareToken = '') {
    const normalizedId = String(activityId || '').toLowerCase();
    const normalizedToken = String(shareToken || '').toLowerCase();
    if (!UUID_PATTERN.test(normalizedId)
      || (normalizedToken && !UUID_PATTERN.test(normalizedToken))) return '';
    const url = new URL('/', origin);
    url.searchParams.set('register_type', 'activity');
    url.searchParams.set('register_id', normalizedId);
    if (normalizedToken) url.searchParams.set('register_token', normalizedToken);
    return url.toString();
  }

  function copyTargetToUrl(search, redirectUrl) {
    const target = fromSearch(search);
    if (!target?.valid || !redirectUrl?.searchParams) return null;
    redirectUrl.searchParams.set('register_type', target.type);
    redirectUrl.searchParams.set('register_id', target.activityId);
    if (target.shareToken) redirectUrl.searchParams.set('register_token', target.shareToken);
    return target;
  }

  function normalizeFields(value) {
    if (!Array.isArray(value) || value.length > MAX_FIELDS) return null;
    const seenIds = new Set();
    const fields = [];
    for (const candidate of value) {
      if (!candidate || typeof candidate !== 'object' || Array.isArray(candidate)) return null;
      const id = typeof candidate.id === 'string' ? candidate.id.trim() : '';
      const label = typeof candidate.label === 'string' ? candidate.label.trim() : '';
      const type = typeof candidate.type === 'string' ? candidate.type : '';
      const required = candidate.required;
      if (!FIELD_ID_PATTERN.test(id) || seenIds.has(id.toLowerCase())
        || !label || label.length > 80 || !FIELD_TYPES.has(type) || typeof required !== 'boolean') return null;
      seenIds.add(id.toLowerCase());
      const field = { id, label, type, required };
      if (type === 'select') {
        if (!Array.isArray(candidate.options) || candidate.options.length < 2 || candidate.options.length > 20
          || candidate.options.some((item) => typeof item !== 'string')) return null;
        const options = candidate.options.map((item) => item.trim());
        const normalizedOptions = new Set();
        for (const option of options) {
          const normalized = option.toLocaleLowerCase();
          if (!option || option.length > 80 || normalizedOptions.has(normalized)) return null;
          normalizedOptions.add(normalized);
        }
        field.options = options;
      } else if (Object.prototype.hasOwnProperty.call(candidate, 'options')) {
        return null;
      }
      fields.push(Object.freeze(field));
    }
    return Object.freeze(fields);
  }

  function validateAnswers(fieldsValue, answersValue) {
    const fields = normalizeFields(fieldsValue);
    if (!fields || !answersValue || typeof answersValue !== 'object' || Array.isArray(answersValue)) return false;
    const keys = Object.keys(answersValue);
    if (keys.length > MAX_FIELDS) return false;
    const fieldMap = new Map(fields.map((field) => [field.id, field]));
    if (keys.some((key) => !fieldMap.has(key))) return false;

    for (const field of fields) {
      const present = Object.prototype.hasOwnProperty.call(answersValue, field.id);
      const value = answersValue[field.id];
      if (!present) {
        if (field.required) return false;
        continue;
      }
      if (field.type === 'text') {
        if (typeof value !== 'string' || value.length > 500 || (field.required && !value.trim())) return false;
      } else if (field.type === 'email') {
        if (typeof value !== 'string' || value.length > 254
          || (value && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value))
          || (field.required && !value.trim())) return false;
      } else if (field.type === 'select') {
        if (typeof value !== 'string' || (value && !field.options.includes(value))
          || (field.required && !value)) return false;
      } else if (field.type === 'checkbox') {
        if (typeof value !== 'boolean' || (field.required && value !== true)) return false;
      }
    }
    return true;
  }

  const api = Object.freeze({
    UUID_PATTERN,
    FIELD_TYPES,
    MAX_FIELDS,
    fromSearch,
    appRegistrationUrl,
    copyTargetToUrl,
    normalizeFields,
    validateAnswers,
  });
  if (typeof window !== 'undefined') window.MeetUGoActivityRegistration = api;
  if (typeof module === 'object' && module.exports) module.exports = api;
})();
