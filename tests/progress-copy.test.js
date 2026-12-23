const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const read = (file) => fs.readFileSync(path.join(__dirname, '..', file), 'utf8');

test('every progress-page data-i18n key has English, Traditional Chinese, and Vietnamese copy', () => {
  const html = read('app/progress.html');
  const source = read('app/progress.js');
  const keys = [...new Set([...html.matchAll(/data-i18n="([^"]+)"/g)].map((match) => match[1]))];
  const locales = ['en', 'zh', 'vi'];

  for (let index = 0; index < locales.length; index += 1) {
    const locale = locales[index];
    const startMarker = `    ${locale}: {`;
    const start = source.indexOf(startMarker);
    assert.notEqual(start, -1, `missing ${locale} locale block`);
    const nextLocale = locales[index + 1];
    const end = nextLocale
      ? source.indexOf(`    ${nextLocale}: {`, start + startMarker.length)
      : source.indexOf('\n    },\n  };', start + startMarker.length);
    assert.notEqual(end, -1, `could not find the end of ${locale} locale block`);
    const block = source.slice(start, end);
    const missing = keys.filter((key) => !new RegExp(`\\b${key}:`).test(block));
    assert.deepEqual(missing, [], `${locale} is missing progress-page copy for: ${missing.join(', ')}`);
  }
});
