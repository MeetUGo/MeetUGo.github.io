const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const planDetail = require('../app/plan-detail.js');

const read = (file) => fs.readFileSync(path.join(__dirname, '..', file), 'utf8');

test('plan detail route parsing accepts one bounded identifier and ignores malformed routes', () => {
  assert.equal(planDetail.planIdFromSearch(''), null);
  assert.equal(planDetail.planIdFromSearch('?view=plans'), null);
  assert.equal(planDetail.planIdFromSearch('?plan=local-plan-7'), 'local-plan-7');
  assert.equal(planDetail.planIdFromSearch('?plan=plan%20with%20spaces'), 'plan with spaces');
  assert.equal(planDetail.planIdFromSearch('?plan='), '');
  assert.equal(planDetail.planIdFromSearch('?plan=first&plan=second'), '');
  assert.equal(planDetail.planIdFromSearch(`?plan=${'x'.repeat(201)}`), '');
});

test('plan links keep app context but discard unrelated view identifiers', () => {
  assert.equal(
    planDetail.planHref('https://meetugo.example/app/?lang=zh&view=manage&community=private&activity=other#top', 'friends plan'),
    '/app/?lang=zh&plan=friends+plan#top',
  );
  assert.equal(planDetail.planHref('not a url', 'plan-1'), '');
  assert.equal(planDetail.planHref('https://meetugo.example/', ''), '');
});

test('detail lookup returns only a record present in the caller-supplied accessible set', () => {
  const publicPlan = { id: 'public-1', title: 'Public plan' };
  const ownerPrivatePlan = { id: 'private-1', personal: true };
  const invitedFriendPlan = { id: 'friend-1', friendPlan: true };
  const accessibleForGuest = [publicPlan];
  const accessibleForOwner = [publicPlan, ownerPrivatePlan, invitedFriendPlan];

  assert.equal(planDetail.findAccessiblePlan(accessibleForGuest, 'public-1'), publicPlan);
  assert.equal(planDetail.findAccessiblePlan(accessibleForGuest, 'private-1'), null);
  assert.equal(planDetail.findAccessiblePlan(accessibleForGuest, 'friend-1'), null);
  assert.equal(planDetail.findAccessiblePlan(accessibleForOwner, 'private-1'), ownerPrivatePlan);
  assert.equal(planDetail.findAccessiblePlan(accessibleForOwner, 'friend-1'), invitedFriendPlan);
  assert.equal(planDetail.findAccessiblePlan(accessibleForOwner, 'missing'), null);
  assert.equal(planDetail.findAccessiblePlan(null, 'public-1'), null);
});

test('location helpers validate coordinates and produce OSM map, embed, or address-search links', () => {
  assert.deepEqual(planDetail.mapCoordinates('10.7769', '106.7009'), {
    latitude: 10.7769,
    longitude: 106.7009,
  });
  assert.equal(planDetail.mapCoordinates('0', '0'), null);
  assert.equal(planDetail.mapCoordinates('', 12), null);
  assert.equal(planDetail.mapCoordinates('91', 12), null);
  assert.equal(planDetail.mapCoordinates(10, '-181'), null);
  assert.equal(planDetail.mapCoordinates('NaN', '0'), null);

  const pinned = planDetail.mapLinks(10.7769, 106.7009, 'District 1, Ho Chi Minh City');
  assert.equal(pinned.coordinates.latitude, 10.7769);
  assert.equal(pinned.coordinates.longitude, 106.7009);
  assert.equal(new URL(pinned.mapUrl).hostname, 'www.openstreetmap.org');
  assert.equal(new URL(pinned.mapUrl).searchParams.get('mlat'), '10.7769');
  assert.match(pinned.embedUrl, /^https:\/\/www\.openstreetmap\.org\/export\/embed\.html\?/);
  assert.equal(new URL(pinned.embedUrl).searchParams.get('marker'), '10.7769,106.7009');

  const addressOnly = planDetail.mapLinks('', '', '  12 Example Street  ');
  assert.equal(addressOnly.embedUrl, '');
  assert.equal(new URL(addressOnly.mapUrl).pathname, '/search');
  assert.equal(new URL(addressOnly.mapUrl).searchParams.get('query'), '12 Example Street');

  const legacyZeroZero = planDetail.mapLinks('0', '0', 'District 1, Ho Chi Minh City');
  assert.equal(legacyZeroZero.coordinates, null);
  assert.equal(legacyZeroZero.embedUrl, '');
  assert.equal(new URL(legacyZeroZero.mapUrl).pathname, '/search');
  assert.deepEqual(planDetail.mapLinks('', '', ''), {
    coordinates: null,
    mapUrl: '',
    embedUrl: '',
  });
});

test('app detail routes use the same accessible event set as the schedule and preserve privacy', () => {
  const app = read('app/app.js');
  const html = read('app/index.html');
  assert.match(app, /planDetail\.findAccessiblePlan\(accessibleEvents\(\), routePlanId\)/);
  assert.match(app, /function accessibleEvents\(\)[\s\S]*?if \(event\.personal\) return Boolean\(event\.localCreated \|\| event\.userId === account\.user\?\.id\)/);
  assert.match(app, /if \(event\.friendPlan\) return Boolean\(isSignedIn\(\) && \(event\.ownerId === account\.user\.id[\s\S]*?friendPlanInviteeIds/);
  assert.match(app, /data-plan-card=/);
  assert.match(app, /closest\('a, button, input, select, textarea/);
  assert.match(html, /id="planDetailView"[\s\S]*?id="planDetailLocation"/);
  assert.match(html, /src="\/plan-detail\.js" defer/);
  assert.match(app, /planDetail\.mapLinks\(event\.latitude, event\.longitude, rawLocation\)/);
  assert.match(app, /const mapLink = map\.coordinates && map\.mapUrl/);
  assert.match(app, /planDetailNoMap: 'No saved map pin is available for this plan\.'/);
  assert.match(app, /referrerpolicy="strict-origin-when-cross-origin" allowfullscreen/);
  for (const key of [
    'planDetailKicker', 'planDetailBack', 'planDetailAddress', 'planDetailPinnedLocation',
    'planDetailMap', 'planDetailOpenMap', 'planDetailMapCredit', 'planDetailNoMap',
    'planDetailLoading', 'planDetailUnavailableTitle', 'planDetailUnavailableCopy', 'planDetailOpenLabel',
  ]) {
    assert.equal((app.match(new RegExp(`${key}:`, 'g')) || []).length, 3, `${key} should be localized in all supported languages`);
  }
});
