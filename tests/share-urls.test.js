const test = require('node:test');
const assert = require('node:assert/strict');
const shareUrls = require('../app/share-urls.js');

const activityId = '6e4d2f08-2c24-4b9d-9d08-118e495d410e';
const companionId = 'f707ad61-41e2-4da6-a30d-53be660b3ed7';
const shareToken = '091cfe8c-c81c-4e67-8a5e-f10fd5e6317a';

function expectedCode(uuid) {
  return Buffer.from(uuid.replaceAll('-', ''), 'hex').toString('base64url');
}

test('encodes UUIDs as canonical 22-character base64url path ids and round-trips them', () => {
  for (const uuid of [activityId, companionId, shareToken]) {
    const code = shareUrls.encodeUuid(uuid);
    assert.equal(code, expectedCode(uuid));
    assert.equal(code.length, 22);
    assert.match(code, /^[A-Za-z0-9_-]{22}$/);
    assert.equal(shareUrls.decodeUuid(code), uuid);
  }
  assert.equal(shareUrls.encodeUuid(activityId.toUpperCase()), expectedCode(activityId));
  assert.equal(shareUrls.encodeUuid('not-a-uuid'), '');
  assert.equal(shareUrls.decodeUuid(`${expectedCode(activityId)}=`), '');
  assert.equal(shareUrls.decodeUuid(`${expectedCode(activityId).slice(0, 21)}B`), '');
});

test('builds short, query-free public and private share paths', () => {
  const activityUrl = new URL(shareUrls.publicShareUrl('https://meetugo.com', 'activity', activityId));
  const companionUrl = new URL(shareUrls.publicShareUrl('https://meetugo.com', 'companion', companionId));
  const privateUrl = new URL(shareUrls.privateShareUrl('https://meetugo.com', shareToken));

  assert.equal(activityUrl.pathname, `/a/${expectedCode(activityId)}`);
  assert.equal(companionUrl.pathname, `/c/${expectedCode(companionId)}`);
  assert.equal(privateUrl.pathname, `/s/${expectedCode(shareToken)}`);
  for (const url of [activityUrl, companionUrl, privateUrl]) {
    assert.equal(url.search, '');
    assert.equal(url.hash, '');
  }
  assert.equal(shareUrls.publicShareUrl('https://meetugo.com', 'personal', activityId), '');
  assert.equal(shareUrls.privateShareUrl('https://meetugo.com', 'invalid'), '');
});

test('canonicalizes legacy query targets without carrying private activity ids into bearer URLs', () => {
  const origin = 'https://meetugo.com';
  assert.equal(
    shareUrls.canonicalUrl(origin, { type: 'activity', id: activityId, shareToken: '' }),
    `https://meetugo.com/a/${expectedCode(activityId)}`,
  );
  assert.equal(
    shareUrls.canonicalUrl(origin, { type: 'companion', id: companionId, shareToken: '' }),
    `https://meetugo.com/c/${expectedCode(companionId)}`,
  );
  assert.equal(
    shareUrls.canonicalUrl(origin, { type: 'activity', id: activityId, shareToken }),
    `https://meetugo.com/s/${expectedCode(shareToken)}`,
  );
  assert.equal(shareUrls.canonicalUrl(origin, { type: 'companion', id: companionId, shareToken }), '');
});

test('resolves short public routes and private bearer paths without query parameters', () => {
  assert.deepEqual(
    shareUrls.fromLocation(`/a/${expectedCode(activityId)}`, ''),
    { type: 'activity', id: activityId, shareToken: '' },
  );
  assert.deepEqual(
    shareUrls.fromLocation(`/c/${expectedCode(companionId)}/`, ''),
    { type: 'companion', id: companionId, shareToken: '' },
  );
  assert.deepEqual(
    shareUrls.fromLocation(`/s/${expectedCode(shareToken)}`, ''),
    { type: 'activity', id: '', shareToken },
  );
});

test('keeps existing share query URLs working and rejects ambiguous or malformed targets', () => {
  assert.deepEqual(
    shareUrls.fromLocation('/share.html', `?type=activity&id=${activityId}`),
    { type: 'activity', id: activityId, shareToken: '' },
  );
  assert.deepEqual(
    shareUrls.fromLocation('/share.html', `?type=activity&id=${activityId}&token=${shareToken}`),
    { type: 'activity', id: activityId, shareToken },
  );
  assert.equal(shareUrls.fromLocation('/share.html', `?type=companion&id=${companionId}&token=${shareToken}`), null);
  assert.equal(shareUrls.fromLocation('/share.html', `?type=activity&type=companion&id=${activityId}`), null);
  assert.equal(shareUrls.fromLocation('/share.html', `?type=activity&id=${activityId}&id=${companionId}`), null);
  assert.equal(shareUrls.fromLocation('/a/not-a-short-id', `?type=activity&id=${activityId}`), null);
  assert.equal(shareUrls.fromLocation(`/a/${expectedCode(activityId)}?type=companion&id=${companionId}`, ''), null);
});
