const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const read = (file) => fs.readFileSync(path.join(__dirname, '..', file), 'utf8');
const helperSource = read('app/site-url.js');

function appOrigin(location) {
  const window = { location };
  vm.runInNewContext(helperSource, { window });
  return window.MeetUGoSiteUrl.appOrigin();
}

test('stable production hosts resolve generated URLs to the canonical MeetUGo domain', () => {
  for (const hostname of [
    'meetugo.com',
    'www.meetugo.com',
    'meetugo.vercel.app',
    'meetugo-site.vercel.app',
  ]) {
    assert.equal(appOrigin({ hostname, origin: `https://${hostname}` }), 'https://meetugo.com', hostname);
  }
  assert.equal(appOrigin({ hostname: 'MEETUGO.COM', origin: 'https://MEETUGO.COM' }), 'https://meetugo.com');
});

test('preview and local URLs retain their own origin', () => {
  for (const location of [
    { hostname: 'meetugo-site-git-arena-5cfcb640-meetugo-github-io-meetugo.vercel.app', origin: 'https://meetugo-site-git-arena-5cfcb640-meetugo-github-io-meetugo.vercel.app' },
    { hostname: 'localhost', origin: 'http://localhost:4175' },
    { hostname: '127.0.0.1', origin: 'http://127.0.0.1:4175' },
    { hostname: '4176-preview.e2b.app', origin: 'https://4176-preview.e2b.app' },
    { hostname: 'meetugo.com.attacker.example', origin: 'https://meetugo.com.attacker.example' },
  ]) {
    assert.equal(appOrigin(location), location.origin, location.hostname);
  }
});

test('all email auth callback entry points use the canonicalized origin helper', () => {
  const backend = read('app/backend.js');
  assert.match(backend, /new URL\(window\.location\.pathname, window\.MeetUGoSiteUrl\.appOrigin\(\)\)/);
  assert.match(backend, /emailRedirectTo: authRedirectUrl\('email-confirmation'\)/);
  assert.match(backend, /redirectTo: authRedirectUrl\('password-recovery'\)/);
  assert.match(backend, /options: \{ emailRedirectTo: authRedirectUrl\('email-confirmation'\) \}/);

  const guestInvite = backend.match(/async function requestGuestFriendInvite\([\s\S]+?\n  }/)?.[0] || '';
  assert.match(guestInvite, /new URL\('\/connect\.html', window\.MeetUGoSiteUrl\.appOrigin\(\)\)/);
  assert.match(guestInvite, /emailRedirectTo: redirectUrl\.toString\(\)/);
});

test('pages load the origin helper before scripts that build auth or share URLs', () => {
  const consumers = {
    'app/index.html': '/backend.js',
    'app/connect.html': '/backend.js',
    'app/friends.html': '/friends-page.js',
    'app/share.html': '/share.js',
  };
  for (const [file, consumer] of Object.entries(consumers)) {
    const html = read(file);
    const helperIndex = html.indexOf('/site-url.js');
    const consumerIndex = html.indexOf(consumer);
    assert.notEqual(helperIndex, -1, `${file} must load site-url.js`);
    assert.notEqual(consumerIndex, -1, `${file} must load ${consumer}`);
    assert.ok(helperIndex < consumerIndex, `${file} must load site-url.js before ${consumer}`);
    if (file === 'app/index.html' || file === 'app/share.html') {
      const shareUrlsIndex = html.indexOf('/share-urls.js');
      assert.notEqual(shareUrlsIndex, -1, `${file} must load share-urls.js`);
      assert.ok(shareUrlsIndex < consumerIndex, `${file} must load share-urls.js before ${consumer}`);
    }
  }

  const progress = read('app/progress.js');
  assert.match(progress, /'meetugo\.com', 'www\.meetugo\.com'/);
});
