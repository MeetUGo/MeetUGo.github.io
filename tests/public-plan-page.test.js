const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const read = (file) => fs.readFileSync(path.join(__dirname, '..', file), 'utf8');

test('plan and activity listings hide long descriptions and public cards navigate to their public pages', () => {
  const app = read('app/app.js');

  assert.match(app, /event\.publicShareable && event\.cloud && !isPrivatePlan && !isFriendsPlan/);
  assert.match(app, /MeetUGoShareUrls\?\.publicShareUrl/);
  assert.match(app, /event\.shareCode/);
  assert.match(app, /const detailsHref = detailsPage \? '' : shareUrl \|\| planDetail\.planHref/);
  assert.match(app, /data-public-plan-href=/);
  assert.match(app, /window\.location\.assign\(card\.dataset\.publicPlanHref\)/);
  assert.match(app, /\$\{detailsPage && description \?/);
  assert.match(app, /detailsPage && participantDescription/);
  assert.match(app, /data-open-plan-link=/);
});

test('share pages use compact activity routes and keep the public card focused', () => {
  const routes = JSON.parse(read('app/vercel.json'));
  const html = read('app/share.html');
  const share = read('app/share.js');
  assert.deepEqual(routes.rewrites, [
    { source: '/a/:shareId', destination: '/share.html' },
    { source: '/c/:shareId', destination: '/share.html' },
    { source: '/s/:shareToken', destination: '/share.html' },
  ]);
  assert.match(html, /class="share-page share-page-compact"/);
  assert.doesNotMatch(html, /class="social-hero"/);
  assert.match(html, /id="shareState"/);
  assert.match(share, /\.select\('id,share_code,/);
  assert.match(share, /query\.eq\('share_code', shareCode\)/);
  assert.match(share, /query\.eq\('id', id\)/);
});

test('public activity detail page displays its address and only shows a map when a pin is saved', () => {
  const html = read('app/share.html');
  const share = read('app/share.js');
  const copy = read('app/social-copy.js');

  assert.ok(html.indexOf('src="/plan-detail.js" defer') < html.indexOf('src="/share.js" defer'));
  assert.match(html, /<meta name="referrer" content="no-referrer">/);
  assert.match(html, /id="shareBackLink"/);
  assert.match(share, /makeRow\(t\('eventWhere'\), String\(row\.location \|\| ''\)\.trim\(\) \|\| t\('noLocation'\)\)/);
  assert.match(share, /function mapLinks\(row\)/);
  assert.match(share, /if \(map\.embedUrl\) \{\s*const locationMap = document\.createElement\('section'\)/);
  assert.match(share, /frame\.className = 'share-map-frame'/);
  assert.match(share, /frame\.referrerPolicy = 'strict-origin-when-cross-origin'/);
  assert.match(share, /creditLink\.href = 'https:\/\/www\.openstreetmap\.org\/copyright'/);
  assert.match(share, /mapLink\.href = map\.mapUrl/);
  assert.match(share, /window\.history\.back\(\)/);
  for (const key of ['mapHeading', 'mapCredit']) {
    assert.equal((copy.match(new RegExp(`${key}:`, 'g')) || []).length, 3, `${key} should have English, Traditional Chinese, and Vietnamese copy`);
  }
});
