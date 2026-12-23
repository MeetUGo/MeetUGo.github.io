const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const shareJoin = require('../app/share-join.js');

const read = (file) => fs.readFileSync(path.join(__dirname, '..', file), 'utf8');
const planId = '123e4567-e89b-42d3-a456-426614174000';
const communityId = '223e4567-e89b-42d3-a456-426614174000';

test('share join links accept only known public plan types and UUID identifiers', () => {
  assert.deepEqual(shareJoin.fromSearch(`?join_type=activity&join_id=${planId}`), {
    type: 'activity', id: planId,
  });
  assert.deepEqual(shareJoin.fromSearch(`join_type=companion&join_id=${planId.toUpperCase()}`), {
    type: 'companion', id: planId,
  });
  assert.equal(shareJoin.fromSearch(`?join_type=friends&join_id=${planId}`), null);
  assert.equal(shareJoin.fromSearch('?join_type=activity&join_id=not-a-uuid'), null);
  assert.equal(shareJoin.fromSearch(`?join_type=activity&join_id=${planId}&join_type=private`), null);
});

test('public share CTAs and auth redirects preserve only the validated join target', () => {
  assert.equal(
    shareJoin.appJoinUrl('https://meetugo.example', 'activity', planId),
    `https://meetugo.example/?join_type=activity&join_id=${planId}`,
  );
  assert.equal(shareJoin.appJoinUrl('https://meetugo.example', 'friends', planId), '');

  const redirect = new URL('https://meetugo.example/?auth_flow=email-confirmation');
  const copied = shareJoin.copyTargetToUrl(
    `?join_type=companion&join_id=${planId}&untrusted=should-not-copy`,
    redirect,
  );
  assert.deepEqual(copied, { type: 'companion', id: planId });
  assert.equal(redirect.searchParams.get('join_type'), 'companion');
  assert.equal(redirect.searchParams.get('join_id'), planId);
  assert.equal(redirect.searchParams.has('untrusted'), false);

  const invalidRedirect = new URL('https://meetugo.example/?auth_flow=email-confirmation');
  assert.equal(shareJoin.copyTargetToUrl('?join_type=friend&join_id=bad', invalidRedirect), null);
  assert.equal(invalidRedirect.searchParams.has('join_id'), false);
});

test('only published public community or companion events can be joined from a share route', () => {
  const publicCommunity = {
    id: communityId, cloud: true, visibility: 'public', status: 'active', joined: false,
  };
  const communityActivity = {
    id: planId, cloud: true, status: 'published', publicShareable: true, communityId,
  };
  const activityTarget = { type: 'activity', id: planId };
  assert.equal(shareJoin.canJoinPublicEvent(communityActivity, activityTarget, publicCommunity), true);
  assert.equal(shareJoin.canJoinPublicEvent({ ...communityActivity, status: 'draft' }, activityTarget, publicCommunity), false);
  assert.equal(shareJoin.canJoinPublicEvent({ ...communityActivity, publicShareable: false }, activityTarget, publicCommunity), false);
  assert.equal(shareJoin.canJoinPublicEvent({ ...communityActivity, personal: true }, activityTarget, publicCommunity), false);
  assert.equal(shareJoin.canJoinPublicEvent({ ...communityActivity, friendPlan: true }, activityTarget, publicCommunity), false);
  assert.equal(shareJoin.canJoinPublicEvent({ ...communityActivity, sample: true }, activityTarget, publicCommunity), false);
  assert.equal(shareJoin.canJoinPublicEvent({ ...communityActivity, cloud: false }, activityTarget, publicCommunity), false);
  assert.equal(shareJoin.canJoinPublicEvent(communityActivity, { type: 'activity', id: communityId }, publicCommunity), false);
  assert.equal(shareJoin.canJoinPublicEvent(communityActivity, activityTarget, { ...publicCommunity, visibility: 'friends' }), false);
  assert.equal(shareJoin.canJoinPublicEvent(communityActivity, activityTarget, { ...publicCommunity, status: 'pending' }), false);

  const companion = { id: planId, cloud: true, status: 'published', publicShareable: true, companionActivity: true };
  assert.equal(shareJoin.canJoinPublicEvent(companion, { type: 'companion', id: planId }), true);
  assert.equal(shareJoin.canJoinPublicEvent({ ...companion, publicShareable: false }, { type: 'companion', id: planId }), false);
  assert.equal(shareJoin.canJoinPublicEvent({ ...companion, friendPlan: true }, { type: 'companion', id: planId }), false);
  assert.equal(shareJoin.canJoinPublicEvent(companion, activityTarget), false);
});

test('community share response joins only its public community, records going, and keeps profile sharing off', async () => {
  const calls = [];
  const event = { id: planId, cloud: true, status: 'published', publicShareable: true, communityId };
  const community = { id: communityId, cloud: true, visibility: 'public', status: 'active', joined: false };
  const backend = {
    async joinCommunity(...args) { calls.push(['joinCommunity', ...args]); },
    async saveRsvp(...args) { calls.push(['saveRsvp', ...args]); },
  };

  const result = await shareJoin.savePublicResponse({
    event, target: { type: 'activity', id: planId }, community, userId: 'member-1', backend,
  });

  assert.deepEqual(calls, [
    ['joinCommunity', communityId, 'member-1'],
    ['saveRsvp', planId, 'member-1', 'going', false],
  ]);
  assert.deepEqual(result, { companionVisible: false });
});

test('companion share responses do not join a community and preserve existing privacy choice', async () => {
  const calls = [];
  const event = {
    id: planId, cloud: true, status: 'published', publicShareable: true, companionActivity: true,
    intent: 'together', companionVisible: true,
  };
  const backend = {
    async saveCompanionRsvp(...args) { calls.push(['saveCompanionRsvp', ...args]); },
  };

  await shareJoin.savePublicResponse({
    event, target: { type: 'companion', id: planId }, userId: 'member-2', backend,
  });

  assert.deepEqual(calls, [['saveCompanionRsvp', planId, 'member-2', 'going', true]]);
  await shareJoin.savePublicResponse({
    event: { ...event, intent: '', companionVisible: true },
    target: { type: 'companion', id: planId }, userId: 'member-2', backend,
  });
  assert.deepEqual(calls[1], ['saveCompanionRsvp', planId, 'member-2', 'going', false]);
});

test('friends-only records cannot use the public share response writer', async () => {
  let writes = 0;
  const privatePlan = {
    id: planId, cloud: true, publicShareable: false, friendPlan: true,
  };
  await assert.rejects(
    shareJoin.savePublicResponse({
      event: privatePlan,
      target: { type: 'activity', id: planId },
      community: { id: communityId, cloud: true, visibility: 'public', status: 'active', joined: false },
      userId: 'member-3',
      backend: {
        async joinCommunity() { writes += 1; },
        async saveRsvp() { writes += 1; },
      },
    }),
    /This public plan is no longer available/,
  );
  assert.equal(writes, 0);
});

test('share and account UI provide translated join guidance and wire RSVP after auth', () => {
  const html = read('app/index.html');
  const shareHtml = read('app/share.html');
  const sharePage = read('app/share.js');
  const backend = read('app/backend.js');
  const app = read('app/app.js');
  const accountCopy = read('app/account-copy.js');
  const socialCopy = read('app/social-copy.js');

  assert.match(html, /class="friends-promo"/);
  assert.match(html, /nav-friends-link/);
  assert.match(html, /id="authReturnCopy"/);
  assert.match(shareHtml, /share-join\.js/);
  assert.match(sharePage, /shareJoin\?\.appJoinUrl/);
  assert.match(sharePage, /shareCommunityJoinNotice/);
  assert.match(backend, /copyTargetToUrl\(currentQuery, redirectUrl\)/);
  assert.match(app, /completeSharedPlanJoin\(sharedJoinTarget\)/);
  assert.match(app, /shareJoin\.savePublicResponse/);
  assert.match(app, /hasPostAuthRoute\(\)/);

  for (const key of ['shareJoinAccountCopy', 'shareJoinConfirmation', 'shareJoinSaved', 'sharePlanUnavailable']) {
    assert.equal((accountCopy.match(new RegExp(`${key}:`, 'g')) || []).length, 3, `${key} should be localized in all three app languages`);
  }
  for (const key of ['shareJoinCta', 'shareJoinNotice', 'shareCommunityJoinNotice']) {
    assert.equal((socialCopy.match(new RegExp(`${key}:`, 'g')) || []).length, 3, `${key} should be localized in all three share-page languages`);
  }
  for (const key of ['friendsPromoEyebrow', 'friendsPromoTitle', 'friendsPromoCopy', 'friendsPromoAction']) {
    assert.equal((app.match(new RegExp(`${key}:`, 'g')) || []).length, 3, `${key} should be localized in all three app languages`);
  }
});
