const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const registration = require('../app/activity-registration.js');

const read = (file) => fs.readFileSync(path.join(__dirname, '..', file), 'utf8');
const planId = '123e4567-e89b-42d3-a456-426614174000';
const shareToken = '523e4567-e89b-42d3-a456-426614174000';
const fields = [
  { id: 'full_name', label: 'Name', type: 'text', required: true },
  { id: 'email_address', label: 'Email', type: 'email', required: false },
  { id: 'meal_choice', label: 'Meal', type: 'select', required: true, options: ['Vegan', 'Regular'] },
  { id: 'consent_ok', label: 'I agree', type: 'checkbox', required: true },
];

test('registration return targets accept only one valid activity id and optional UUID share token', () => {
  assert.equal(registration.fromSearch(''), null);
  assert.deepEqual(registration.fromSearch(`?register_type=activity&register_id=${planId}`), {
    valid: true, type: 'activity', activityId: planId, shareToken: '',
  });
  assert.deepEqual(registration.fromSearch(`register_type=activity&register_id=${planId.toUpperCase()}&register_token=${shareToken.toUpperCase()}`), {
    valid: true, type: 'activity', activityId: planId, shareToken,
  });
  for (const search of [
    `?register_type=companion&register_id=${planId}`,
    '?register_type=activity&register_id=not-a-uuid',
    `?register_type=activity&register_id=${planId}&register_id=${planId}`,
    `?register_type=activity&register_id=${planId}&register_token=`,
    `?register_type=activity&register_id=${planId}&register_token=bad`,
    `?register_type=activity&register_id=${planId}&register_token=${shareToken}&register_token=${shareToken}`,
    `?register_token=${shareToken}`,
  ]) {
    assert.equal(registration.fromSearch(search)?.valid, false, search);
  }
});

test('registration links preserve only validated targets through an auth redirect', () => {
  const publicUrl = registration.appRegistrationUrl('https://meetugo.example', planId);
  assert.equal(publicUrl, `https://meetugo.example/?register_type=activity&register_id=${planId}`);
  const privateUrl = registration.appRegistrationUrl('https://meetugo.example', planId, shareToken);
  assert.equal(privateUrl, `https://meetugo.example/?register_type=activity&register_id=${planId}&register_token=${shareToken}`);
  assert.equal(registration.appRegistrationUrl('https://meetugo.example', 'bad'), '');
  assert.equal(registration.appRegistrationUrl('https://meetugo.example', planId, 'bad'), '');

  const redirect = new URL('https://meetugo.example/?auth_flow=email-confirmation');
  assert.deepEqual(registration.copyTargetToUrl(`?register_type=activity&register_id=${planId}&register_token=${shareToken}&untrusted=x`, redirect), {
    valid: true, type: 'activity', activityId: planId, shareToken,
  });
  assert.equal(redirect.searchParams.get('register_type'), 'activity');
  assert.equal(redirect.searchParams.get('register_id'), planId);
  assert.equal(redirect.searchParams.get('register_token'), shareToken);
  assert.equal(redirect.searchParams.has('untrusted'), false);
  const invalid = new URL('https://meetugo.example/?auth_flow=email-confirmation');
  assert.equal(registration.copyTargetToUrl(`?register_type=activity&register_id=${planId}&register_token=bad`, invalid), null);
  assert.equal(invalid.searchParams.has('register_id'), false);
});

test('registration fields reject malformed schema and normalize safe select choices', () => {
  const normalized = registration.normalizeFields(fields);
  assert.equal(normalized.length, 4);
  assert.equal(Object.isFrozen(normalized), true);
  assert.equal(Object.isFrozen(normalized[2]), true);
  assert.deepEqual(normalized[2].options, ['Vegan', 'Regular']);
  assert.equal(registration.normalizeFields('not-an-array'), null);
  assert.equal(registration.normalizeFields(Array.from({ length: 21 }, (_, index) => ({
    id: `field_${index}`, label: `Field ${index}`, type: 'text', required: false,
  }))), null);
  assert.equal(registration.normalizeFields([{ ...fields[0], required: 'yes' }]), null);
  assert.equal(registration.normalizeFields([{ ...fields[0], label: 9 }]), null);
  assert.equal(registration.normalizeFields([{ ...fields[2], options: ['Vegan', true] }]), null);
  assert.equal(registration.normalizeFields([{ ...fields[2], options: ['Vegan', ' vegan '] }]), null);
  assert.equal(registration.normalizeFields([{ ...fields[0] }, { ...fields[0], id: 'FULL_NAME' }]), null);
});

test('registration answers enforce exact fields, required values, types, and choices', () => {
  const answers = {
    full_name: 'Alex', email_address: 'alex@example.com', meal_choice: 'Vegan', consent_ok: true,
  };
  assert.equal(registration.validateAnswers(fields, answers), true);
  assert.equal(registration.validateAnswers(fields, { ...answers, extra: 'unexpected' }), false);
  assert.equal(registration.validateAnswers(fields, { ...answers, full_name: '  ' }), false);
  assert.equal(registration.validateAnswers(fields, { ...answers, email_address: 'not-an-email' }), false);
  assert.equal(registration.validateAnswers(fields, { ...answers, meal_choice: 'Other' }), false);
  assert.equal(registration.validateAnswers(fields, { ...answers, consent_ok: false }), false);
  assert.equal(registration.validateAnswers(fields, { ...answers, full_name: 'x'.repeat(501) }), false);
  assert.equal(registration.validateAnswers(fields, { full_name: 'Alex', meal_choice: 'Regular', consent_ok: true }), true);
  assert.equal(registration.validateAnswers(fields, { email_address: 'alex@example.com', meal_choice: 'Regular', consent_ok: true }), false);
  assert.equal(registration.validateAnswers(fields, null), false);
});

test('new community activities stay draft unless the organizer explicitly publishes them', () => {
  const appHtml = read('app/index.html');
  const app = read('app/app.js');
  const backend = read('app/backend.js');
  const migration = read('supabase/migrations/20261226044903_community_activity_publication_visibility_registration.sql');

  assert.match(appHtml, /id="eventSaveButton"[^>]*value="save"/);
  assert.match(appHtml, /id="eventPublishButton"[^>]*value="publish" hidden/);
  assert.match(app, /const publishActivity = selectedType === 'activity' && event\.submitter\?\.value === 'publish'/);
  const createActivity = app.match(/const createdActivity = await backend\.createPlan\([\s\S]+?await refreshAccountWorkspace\(await backend\.getSession\(\)\);/)?.[0] || '';
  assert.match(createActivity, /if \(publishActivity\) \{[\s\S]+?await backend\.setActivityPublicationStatus\(createdActivityId, 'published'\)/);
  assert.match(backend, /async function setActivityPublicationStatus\(planId, status\)[\s\S]+?rpc\('set_activity_publication_status'/);
  assert.match(migration, /alter column status set default 'draft'/);
  assert.match(migration, /status = 'draft'/);
  assert.match(app, /await backend\.createPersonalPlan\(plan, account\.user\.id\)/);
  assert.match(app, /await backend\.createFriendPlan\(\{ \.\.\.plan, inviteeIds: friendInviteeIds \}\)/);
  assert.match(app, /await backend\.createCompanionPlan\(plan\)/);
  assert.match(backend, /rpc\('create_companion_activity'/);
});

test('private share rendering resolves bearer links without exposing tokens to the public plan query', () => {
  const share = read('app/share.js');
  const shareHtml = read('app/share.html');
  const appHtml = read('app/index.html');
  const app = read('app/app.js');
  const backend = read('app/backend.js');
  const migration = read('supabase/migrations/20261226044903_community_activity_publication_visibility_registration.sql');
  const tokenBranch = share.match(/if \(type === 'activity' && shareToken\) \{[\s\S]+?renderPlan\(row, type, shareToken\);[\s\S]+?return;\n      \}/)?.[0] || '';
  assert.match(tokenBranch, /rpc\('get_link_shared_activity', \{ p_share_token: shareToken \}\)/);
  assert.match(tokenBranch, /row\.status !== 'published' \|\| row\.visibility !== 'link'/);
  assert.match(tokenBranch, /String\(row\.id \|\| ''\)\.toLowerCase\(\) !== id/);
  assert.match(share, /\.eq\('visibility', 'public'\)/);
  assert.match(share, /shareToken\?\.appRegistrationUrl|activityRegistration\?\.appRegistrationUrl/);
  assert.match(shareHtml, /<meta name="referrer" content="no-referrer">/);
  assert.match(appHtml, /<meta name="referrer" content="no-referrer">/);
  assert.match(backend, /getActivityRegistrationContext\(planId, shareToken = ''\)/);
  assert.match(backend, /target_plan_id: planId,[\s\S]+?p_share_token: shareToken \|\| null/);
  assert.match(backend, /MeetUGoShareUrls\?\.privateShareUrl\(window\.MeetUGoSiteUrl\.appOrigin\(\), token\)/);
  assert.match(app, /completeActivityRegistrationFromLocation/);
  assert.match(app, /clearActivityRegistrationTargetFromUrl/);
  assert.match(app, /activityRegistration\.validateAnswers\(fields, answers\)/);
  assert.match(backend, /db\.rpc\('get_my_activity_registrations'\)/);
  assert.match(app, /registeredOnlyPlans/);
  assert.match(app, /\['pending', 'approved'\]\.includes\(event\.registrationStatus\)/);
  assert.match(app, /intent: '',\s*companionVisible: true/);
  assert.match(app, /if \(event\.cloud && event\.communityId && !event\.companionActivity/);
  assert.match(migration, /create or replace function public\.get_link_shared_activity\(p_share_token uuid\)/);
  assert.match(migration, /grant execute on function public\.get_link_shared_activity\(uuid\) to anon, authenticated/);
  assert.match(migration, /create or replace function public\.submit_activity_registration\(/);
  assert.match(migration, /selected_plan\.visibility = 'link'[\s\S]+?link\.token = p_share_token/);
  assert.match(migration, /create or replace function public\.get_my_activity_registrations\(\)/);
  assert.match(migration, /grant execute on function public\.get_my_activity_registrations\(\) to authenticated/);
  const myRegistrations = migration.match(/create or replace function public\.get_my_activity_registrations\(\)[\s\S]+?\n\$\$;/)?.[0] || '';
  assert.match(myRegistrations, /registration\.user_id = auth\.uid\(\)/);
  assert.match(myRegistrations, /plan\.status = 'published'/);
  assert.doesNotMatch(myRegistrations, /registration\.answers|form_snapshot/);
  assert.doesNotMatch(migration, /grant select on public\.activity_share_links/i);
});

test('organizer registration roster uses scoped registration RPCs and only offers review for pending rows', () => {
  const organizerTools = read('app/organizer-tools.js');
  const backend = read('app/backend.js');
  const delegationCopy = read('app/app.js');
  assert.match(organizerTools, /backend\.getActivityRegistrations\(requestedPlanId\)/);
  assert.match(organizerTools, /backend\.reviewActivityRegistration\(activity\.id, targetUserId, decision\)/);
  assert.match(organizerTools, /status === 'pending' && activity\.canEditActivity === true/);
  assert.match(organizerTools, /renderRegistrationAnswers\(row\)/);
  assert.match(organizerTools, /data-review-registration=/);
  assert.doesNotMatch(organizerTools, /getActivityRsvps|get_activity_rsvps/);
  assert.doesNotMatch(backend, /getActivityRsvps|rpc\('get_activity_rsvps'/);
  assert.match(delegationCopy, /delegationViewRsvps: 'View registration answers'/);
});
