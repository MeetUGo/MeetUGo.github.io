const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const shareJoin = require('../app/share-join.js');

const read = (file) => fs.readFileSync(path.join(__dirname, '..', file), 'utf8');
const planId = '123e4567-e89b-42d3-a456-426614174000';
const communityId = '223e4567-e89b-42d3-a456-426614174000';

test('legacy share join links remain available only for companion plans', () => {
  assert.equal(shareJoin.fromSearch(`?join_type=activity&join_id=${planId}`), null);
  assert.deepEqual(shareJoin.fromSearch(`join_type=companion&join_id=${planId.toUpperCase()}`), {
    type: 'companion', id: planId,
  });
  assert.equal(shareJoin.fromSearch(`?join_type=friends&join_id=${planId}`), null);
  assert.equal(shareJoin.fromSearch('?join_type=companion&join_id=not-a-uuid'), null);
  assert.equal(shareJoin.fromSearch(`?join_type=companion&join_id=${planId}&join_type=private`), null);
});

test('companion share CTAs and auth redirects preserve only a validated join target', () => {
  assert.equal(
    shareJoin.appJoinUrl('https://meetugo.example', 'companion', planId),
    `https://meetugo.example/?join_type=companion&join_id=${planId}`,
  );
  assert.equal(shareJoin.appJoinUrl('https://meetugo.example', 'activity', planId), '');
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
  assert.equal(shareJoin.copyTargetToUrl('?join_type=activity&join_id=bad', invalidRedirect), null);
  assert.equal(invalidRedirect.searchParams.has('join_id'), false);
});

test('only published public companion plans can be joined from the legacy share route', () => {
  const communityActivity = {
    id: planId, cloud: true, status: 'published', publicShareable: true, communityId,
  };
  const activityTarget = { type: 'activity', id: planId };
  const publicCommunity = { id: communityId, cloud: true, visibility: 'public', status: 'active', joined: false };
  assert.equal(shareJoin.canJoinPublicEvent(communityActivity, activityTarget, publicCommunity), false);
  assert.equal(shareJoin.canJoinPublicEvent({ ...communityActivity, status: 'draft' }, activityTarget, publicCommunity), false);

  const companion = { id: planId, cloud: true, status: 'published', publicShareable: true, companionActivity: true };
  assert.equal(shareJoin.canJoinPublicEvent(companion, { type: 'companion', id: planId }), true);
  assert.equal(shareJoin.canJoinPublicEvent({ ...companion, publicShareable: false }, { type: 'companion', id: planId }), false);
  assert.equal(shareJoin.canJoinPublicEvent({ ...companion, friendPlan: true }, { type: 'companion', id: planId }), false);
  assert.equal(shareJoin.canJoinPublicEvent(companion, activityTarget), false);
});

test('companion share responses preserve existing privacy choice and never join a community', async () => {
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

test('community activities cannot use the legacy RSVP writer, including link-only activities', async () => {
  let writes = 0;
  for (const visibility of ['public', 'members', 'link']) {
    const event = {
      id: planId, cloud: true, status: 'published', publicShareable: visibility === 'public',
      communityId, visibility,
    };
    await assert.rejects(
      shareJoin.savePublicResponse({
        event,
        target: { type: 'activity', id: planId },
        community: { id: communityId, cloud: true, visibility: 'public', status: 'active', joined: false },
        userId: 'member-3',
        backend: {
          async joinCommunity() { writes += 1; },
          async saveRsvp() { writes += 1; },
          async saveCompanionRsvp() { writes += 1; },
        },
      }),
      /This public plan is no longer available/,
    );
  }
  assert.equal(writes, 0);
});

test('friends-only records cannot use the public share response writer', async () => {
  let writes = 0;
  const privatePlan = { id: planId, cloud: true, publicShareable: false, friendPlan: true };
  await assert.rejects(
    shareJoin.savePublicResponse({
      event: privatePlan,
      target: { type: 'companion', id: planId },
      userId: 'member-3',
      backend: { async saveCompanionRsvp() { writes += 1; } },
    }),
    /This public plan is no longer available/,
  );
  assert.equal(writes, 0);
});

test('share and account UI keep community registration separate from companion RSVPs', () => {
  const html = read('app/index.html');
  const shareHtml = read('app/share.html');
  const sharePage = read('app/share.js');
  const backend = read('app/backend.js');
  const app = read('app/app.js');
  const socialCopy = read('app/social-copy.js');

  assert.match(html, /class="friends-promo"/);
  assert.match(html, /nav-friends-link/);
  assert.match(html, /id="activityRegistrationForm"/);
  assert.match(shareHtml, /share-join\.js/);
  assert.match(shareHtml, /activity-registration\.js/);
  assert.match(sharePage, /get_link_shared_activity/);
  assert.match(sharePage, /appRegistrationUrl/);
  assert.match(sharePage, /sharePrivateRegistrationNotice/);
  assert.match(backend, /MeetUGoActivityRegistration\?\.copyTargetToUrl/);
  assert.match(app, /completeActivityRegistrationFromLocation/);
  assert.match(app, /submitActivityRegistration\(/);
  assert.match(sharePage, /shareJoin\?\.appJoinUrl/);

  for (const key of ['shareJoinCta', 'shareJoinNotice', 'shareCommunityJoinNotice', 'shareRegisterCta', 'shareActivityNoLogin', 'shareCommunityRegistrationNotice', 'sharePrivateHeading', 'sharePrivateIntro', 'sharePrivateRegistrationNotice']) {
    assert.equal((socialCopy.match(new RegExp(`${key}:`, 'g')) || []).length, 3, `${key} should be localized in all three share-page languages`);
  }
});
