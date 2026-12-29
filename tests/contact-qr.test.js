const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');

const root = path.resolve(__dirname, '..');

test('the supplied Telegram QR is linked from both site footers and bundled for the app', () => {
  const siteHtml = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
  const appHtml = fs.readFileSync(path.join(root, 'app/index.html'), 'utf8');
  const siteQr = fs.readFileSync(path.join(root, 'assets/contact-telegram.jpg'));
  const appQr = fs.readFileSync(path.join(root, 'app/contact-telegram.jpg'));

  assert.match(siteHtml, /href="https:\/\/t\.me\/tg_021up"[\s\S]*?src="assets\/contact-telegram\.jpg"/);
  assert.match(siteHtml, /@TG_021UP/);
  assert.match(appHtml, /href="https:\/\/t\.me\/tg_021up"[\s\S]*?src="\/contact-telegram\.jpg"/);
  assert.match(appHtml, /data-i18n="footerTelegramContact"/);
  assert.deepEqual(appQr, siteQr, 'the app uses the unmodified supplied QR image');
});
