const test = require('node:test');
const assert = require('node:assert/strict');
const shareUrls = require('../app/share-urls.js');

const activityId = '6e4d2f08-2c24-4b9d-9d08-118e495d410e';
const companionId = 'f707ad61-41e2-4da6-a30d-53be660b3ed7';
const shareToken = '091cfe8c-c81c-4e67-8a5e-f10fd5e6317a';
const activityCode = 'aB3kP9xQ2m';
const companionCode = 'Z7_f0Gc2Kt';

function expectedUuidCode(uuid) {
  return Buffer.from(uuid.replaceAll('-', ''), 'hex').toString('base64url');
}

test('encodes UUIDs canonically for private tokens and legacy public routes', () => {
  for (const uuid of [activityId, companionId, shareToken]) {
    const code = shareUrls.encodeUuid(uuid);
    assert.equal(code, expectedUuidCode(uuid));
    assert.equal(code.length, 22);
    assert.match(code, /^[A-Za-z0-9_-]{22}$/);
    assert.equal(shareUrls.decodeUuid(code), uuid);
  }
  assert.equal(shareUrls.encodeUuid(activityId.toUpperCase()), expectedUuidCode(activityId));
  assert.equal(shareUrls.encodeUuid('not-a-uuid'), '');
  assert.equal(shareUrls.decodeUuid(`${expectedUuidCode(activityId)}=`), '');
  assert.equal(shareUrls.decodeUuid(`${expectedUuidCode(activityId).slice(0, 21)}B`), '');
});

test('builds 10-character public codes and keeps private bearer links at full entropy', () => {
  const activityUrl = new URL(shareUrls.publicShareUrl('https://meetugo.com', 'activity', activityCode));
  const companionUrl = new URL(shareUrls.publicShareUrl('https://meetugo.com', 'companion', companionCode));
  const privateUrl = new URL(shareUrls.privateShareUrl('https://meetugo.com', shareToken));

  assert.equal(activityUrl.pathname, `/a/${activityCode}`);
  assert.equal(companionUrl.pathname, `/c/${companionCode}`);
  assert.equal(privateUrl.pathname, `/s/${expectedUuidCode(shareToken)}`);
  assert.equal(shareUrls.normalizeShareCode(activityCode), activityCode);
  assert.equal(shareUrls.normalizeShareCode('bad-code'), '');
  for (const url of [activityUrl, companionUrl, privateUrl]) {
    assert.equal(url.search, '');
    assert.equal(url.hash, '');
  }
  assert.equal(shareUrls.publicShareUrl('https://meetugo.com', 'personal', activityCode), '');
  assert.equal(shareUrls.publicShareUrl('https://meetugo.com', 'activity', activityId), '');
  assert.equal(shareUrls.privateShareUrl('https://meetugo.com', 'invalid'), '');
});

test('canonicalizes old public URLs to short codes without putting private plan ids in the URL', () => {
  const origin = 'https://meetugo.com';
  assert.equal(
    shareUrls.canonicalUrl(origin, { type: 'activity', id: activityId, shareCode: activityCode, shareToken: '' }),
    `https://meetugo.com/a/${activityCode}`,
  );
  assert.equal(
    shareUrls.canonicalUrl(origin, { type: 'companion', id: companionId, shareCode: companionCode, shareToken: '' }),
    `https://meetugo.com/c/${companionCode}`,
  );
  assert.equal(
    shareUrls.canonicalUrl(origin, { type: 'activity', id: activityId, shareCode: companionCode, shareToken }),
    `https://meetugo.com/s/${expectedUuidCode(shareToken)}`,
  );
  assert.equal(shareUrls.canonicalUrl(origin, { type: 'companion', id: companionId, shareToken }), '');
});

test('resolves short public codes, legacy reversible public paths, and private bearer paths', () => {
  assert.deepEqual(
    shareUrls.fromLocation(`/a/${activityCode}`, ''),
    { type: 'activity', id: '', shareCode: activityCode, shareToken: '' },
  );
  assert.deepEqual(
    shareUrls.fromLocation(`/c/${companionCode}/`, ''),
    { type: 'companion', id: '', shareCode: companionCode, shareToken: '' },
  );
  assert.deepEqual(
    shareUrls.fromLocation(`/a/${expectedUuidCode(activityId)}`, ''),
    { type: 'activity', id: activityId, shareCode: '', shareToken: '' },
  );
  assert.deepEqual(
    shareUrls.fromLocation(`/s/${expectedUuidCode(shareToken)}`, ''),
    { type: 'activity', id: '', shareCode: '', shareToken },
  );
});

test('keeps old query URLs working and rejects ambiguous or malformed share targets', () => {
  assert.deepEqual(
    shareUrls.fromLocation('/share.html', `?type=activity&id=${activityId}`),
    { type: 'activity', id: activityId, shareCode: '', shareToken: '' },
  );
  assert.deepEqual(
    shareUrls.fromLocation('/share.html', `?type=activity&id=${activityId}&token=${shareToken}`),
    { type: 'activity', id: activityId, shareCode: '', shareToken },
  );
  assert.equal(shareUrls.fromLocation('/share.html', `?type=companion&id=${companionId}&token=${shareToken}`), null);
  assert.equal(shareUrls.fromLocation('/share.html', `?type=activity&type=companion&id=${activityId}`), null);
  assert.equal(shareUrls.fromLocation('/share.html', `?type=activity&id=${activityId}&id=${companionId}`), null);
  assert.equal(shareUrls.fromLocation('/a/tooShort', `?type=activity&id=${activityId}`), null);
  assert.equal(shareUrls.fromLocation('/a/12345678901', ''), null);
  assert.equal(shareUrls.fromLocation('/s/shorttoken', ''), null);
  assert.equal(shareUrls.fromLocation(`/a/${activityCode}?type=companion&id=${companionId}`, ''), null);
});
