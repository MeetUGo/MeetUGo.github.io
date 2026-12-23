const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const listing = require('../app/friend-plan-listing.js');

const read = (file) => fs.readFileSync(path.join(__dirname, '..', file), 'utf8');

const invitedPlan = (response = '') => ({
  friendPlan: true,
  ownerId: 'owner-1',
  friendPlanInviteeIds: ['invitee-1'],
  intent: response,
});

test('a private friend-plan invite appears in My Schedule before an RSVP and when accepted', () => {
  assert.equal(listing.isInMySchedule(invitedPlan(''), 'invitee-1', true), true);
  assert.equal(listing.isInMySchedule(invitedPlan('going'), 'invitee-1', true), true);
});

test('declining a private friend-plan invite removes it from My Schedule but not discovery', () => {
  const declinedPlan = invitedPlan('not_going');
  assert.equal(listing.isInMySchedule(declinedPlan, 'invitee-1', true), false);
  const app = read('app/app.js');
  const discoverMode = app.match(/function planEventsForCurrentMode\([\s\S]+?\n  \}/)?.[0] || '';
  assert.match(discoverMode, /accessible\.filter\(\(event\) => !event\.personal\)/);
  assert.match(app, /friendPlanListing\.isInMySchedule\(event, account\.user\?\.id, isSignedIn\(\)\)/);
});

test('only the owner or an invited, signed-in friend can have the plan in My Schedule', () => {
  const event = invitedPlan();
  assert.equal(listing.isInMySchedule(event, 'owner-1', true), true);
  assert.equal(listing.isInMySchedule(event, 'other-1', true), false);
  assert.equal(listing.isInMySchedule(event, 'invitee-1', false), false);
  assert.equal(listing.isInMySchedule({ ...event, friendPlanInviteeIds: [] }, 'invitee-1', true), false);
  assert.equal(listing.isInMySchedule({ ...event, friendPlanInviteeIds: 'invitee-1' }, 'invitee-1', true), false);
});

test('friend plan card copy describes pending attendance in English, Traditional Chinese, and Vietnamese', () => {
  const app = read('app/app.js');
  for (const value of [
    'friendPlanInvitedStatus: \'You’re invited; your RSVP is pending.\'',
    'friendPlanInvitedStatus: \'你已受邀，尚未回覆是否參加。\'',
    'friendPlanInvitedStatus: \'Bạn được mời nhưng chưa phản hồi tham gia.\'',
  ]) {
    assert.ok(app.includes(value), `missing localized copy: ${value}`);
  }
  assert.match(read('app/index.html'), /<script src="\/friend-plan-listing\.js" defer><\/script>/);
});
