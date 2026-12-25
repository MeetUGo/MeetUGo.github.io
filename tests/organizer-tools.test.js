const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const organizerTools = require('../app/organizer-tools.js');

const read = (file) => fs.readFileSync(path.join(__dirname, '..', file), 'utf8');
const migration = read('supabase/migrations/20261223105528_organizer_tools_marketplace_voting.sql');
const checkinMigration = read('supabase/migrations/20261223150551_20261223121500_activity_checkin_preinstalled.sql');

test('poll choices are trimmed, bounded, case-insensitively unique, and limited to 20', () => {
  assert.deepEqual(organizerTools.normalizeOptions(' Maya  \nLan\n'), ['Maya', 'Lan']);
  assert.equal(organizerTools.normalizeOptions('Maya'), null);
  assert.equal(organizerTools.normalizeOptions('Maya\nmaya'), null);
  assert.equal(organizerTools.normalizeOptions(`${'x'.repeat(121)}\nOther`), null);
  assert.equal(organizerTools.normalizeOptions(Array.from({ length: 21 }, (_, index) => `Option ${index + 1}`)), null);
});

test('poll response normalization exposes aggregate counts and only the viewer’s own ballot', () => {
  const poll = organizerTools.normalizePoll({
    id: 'poll-1', plan_id: 'plan-1', title: 'Choose a walk lead', poll_type: 'people',
    max_choices: 2, status: 'open', total_voters: 3, can_manage: false,
    viewer_option_ids: ['option-1'], results_visible: true,
    options: [
      { id: 'option-1', label: 'Maya', vote_count: 2, position: 0 },
      { id: 'option-2', label: 'Lan', vote_count: 1, position: 1 },
    ],
  });
  assert.equal(poll.type, 'people');
  assert.equal(poll.totalVoters, 3);
  assert.equal(poll.resultsVisible, true);
  assert.deepEqual(poll.viewerOptionIds, ['option-1']);
  assert.equal(poll.options[0].voteCount, 2);
  assert.equal(Object.hasOwn(poll, 'voters'), false);
  assert.equal(organizerTools.percentage(1, 4), 25);
  assert.equal(organizerTools.normalizePoll({ id: 'bad', options: 'not-an-array' }), null);
});

test('check-in normalization keeps attendance private to members and exposes the roster only to organizers', () => {
  const member = organizerTools.normalizeActivityCheckin({
    plan_id: 'fd9be341-81d1-4a85-9b8c-e270f0b3a552',
    can_manage: false,
    is_open: true,
    has_checked_in: false,
    attendee_count: 7,
    attendees: [{ user_id: '77d05ce1-3027-4da0-96a1-0f14a62d83fb', display_name: 'Another person', checked_in_at: '2026-12-20T10:00:00Z' }],
  });
  assert.equal(member.canManage, false);
  assert.equal(member.isOpen, true);
  assert.equal(member.hasCheckedIn, false);
  assert.equal(member.attendeeCount, 0);
  assert.deepEqual(member.attendees, []);
  assert.equal(Object.hasOwn(member, 'token'), false);

  const manager = organizerTools.normalizeActivityCheckin({
    plan_id: 'fd9be341-81d1-4a85-9b8c-e270f0b3a552',
    can_manage: true,
    is_open: true,
    has_checked_in: true,
    checked_in_at: '2026-12-20T10:00:00Z',
    attendee_count: 1,
    attendees: [{ user_id: '77d05ce1-3027-4da0-96a1-0f14a62d83fb', display_name: 'Member', checked_in_at: '2026-12-20T10:00:00Z' }],
  });
  assert.equal(manager.hasCheckedIn, true);
  assert.equal(manager.attendeeCount, 1);
  assert.equal(manager.attendees[0].displayName, 'Member');
  assert.equal(Object.hasOwn(manager, 'token'), false);
  assert.equal(organizerTools.normalizeActivityCheckin(null), null);
  assert.equal(organizerTools.canInstall({ status: 'published', pricing_model: 'free', tool_kind: 'native_checkin' },
    { status: 'active', canManage: true }, false), false);
});

test('only a community tools manager can install a published free native tool into an active community', () => {
  const tool = { status: 'published', pricing_model: 'free', tool_kind: 'native_poll' };
  const activeCommunity = { status: 'active', canManage: true, canManageTools: true };
  assert.equal(organizerTools.canInstall(tool, activeCommunity, false), true);
  assert.equal(organizerTools.canInstall(tool, activeCommunity, true), false);
  assert.equal(organizerTools.canInstall({ ...tool, pricing_model: 'paid' }, activeCommunity, false), false);
  assert.equal(organizerTools.canInstall({ ...tool, status: 'draft' }, activeCommunity, false), false);
  assert.equal(organizerTools.canInstall(tool, { ...activeCommunity, status: 'pending' }, false), false);
  assert.equal(organizerTools.canInstall(tool, { ...activeCommunity, canManageTools: false }, false), false);
  assert.equal(organizerTools.canInstall(tool, { status: 'active', canManage: true }, false), false);
});

test('poll creation is gated by poll-management scope rather than activity-edit scope', () => {
  const tools = read('app/organizer-tools.js');
  const handler = tools.match(/async function handleCreatePoll\(form\)[\s\S]+?function handleClosePoll/)?.[0] || '';
  assert.match(handler, /activity\?\.canManagePolls !== true/);
  assert.doesNotMatch(handler, /activity\?\.canManage\b/);
});

test('new organizer tools are a separate app view and community activities link to voting', () => {
  const html = read('app/index.html');
  const app = read('app/app.js');
  assert.match(html, /<button class="nav-button" id="toolStoreNav"[^>]*data-view="tools"/);
  assert.match(html, /id="toolStoreView"[^>]*hidden/);
  assert.match(html, /<script src="\/organizer-tools\.js" defer><\/script>/);
  assert.match(app, /\['toolStoreView', 'tools'\]/);
  assert.match(app, /data-open-polls="\$\{escapeHTML\(event\.id\)\}"/);
  assert.match(app, /function openToolStore\(activityId = ''/);
  assert.match(app, /const requestedView = query\.get\('view'\);[\s\S]+?if \(requestedView === 'tools'\)/);
  assert.match(app, /eventVotingAction:/);
});

test('developer applications are separate from account roles and reviewed by admins only', () => {
  assert.match(migration, /create table public\.developer_profiles/);
  assert.match(migration, /status text not null default 'pending' check \(status in \('pending', 'approved', 'declined', 'suspended'\)\)/);
  assert.match(migration, /create or replace function public\.apply_for_developer_account/);
  assert.match(migration, /create or replace function public\.review_developer_application/);
  assert.match(migration, /if not public\.is_admin\(\) then[\s\S]+?Administrator permission required/);
  assert.match(migration, /create policy developer_profiles_read_self_or_admin/);
  assert.doesNotMatch(migration, /update public\.profiles[\s\S]+?set role\s*=/i);
});

test('marketplace installs and poll creation enforce manager, approved-community, and free-tool boundaries', () => {
  assert.match(migration, /create table public\.marketplace_tools/);
  assert.match(migration, /create table public\.community_tool_installations/);
  assert.match(migration, /create or replace function public\.install_marketplace_tool/);
  assert.match(migration, /public\.can_manage_community\(p_community_id\)/);
  assert.match(migration, /Only approved communities can install tools/);
  assert.match(migration, /Paid tool checkout is not available yet/);
  assert.match(migration, /create or replace function public\.create_activity_poll/);
  assert.match(migration, /Install the community voting tool before creating a poll/);
});

test('approved developers can submit free or paid catalog listings and admins review them', () => {
  const submitFunction = migration.match(/create or replace function public\.submit_marketplace_tool\([\s\S]+?\n\$\$;/)?.[0] || '';
  const reviewFunction = migration.match(/create or replace function public\.review_marketplace_tool\([\s\S]+?\n\$\$;/)?.[0] || '';
  const toolsUi = read('app/organizer-tools.js');
  assert.match(migration, /tool_kind in \('native_poll', 'catalog_only'\)/);
  assert.match(migration, /create policy marketplace_tools_read_visible[\s\S]+?publisher_user_id = auth\.uid\(\)[\s\S]+?public\.is_admin\(\)/);
  assert.match(submitFunction, /developer\.status = 'approved'/);
  assert.match(submitFunction, /p_pricing_model not in \('free', 'paid'\)/);
  assert.match(submitFunction, /tool_kind = 'catalog_only'/);
  assert.match(submitFunction, /status = 'pending_review'/);
  assert.match(reviewFunction, /if not public\.is_admin\(\) then/);
  assert.match(reviewFunction, /'approved', 'rejected'/);
  assert.match(reviewFunction, /then 'published' else 'rejected'/);
  assert.match(toolsUi, /id="marketplaceListingForm"/);
  assert.match(toolsUi, /backend\.submitMarketplaceTool/);
  assert.match(toolsUi, /data-review-tool=/);
});

test('vote writes enforce community membership, poll state, option ownership, and choice limits', () => {
  const voteFunction = migration.match(/create or replace function public\.submit_activity_vote\([\s\S]+?\n\$\$;/)?.[0] || '';
  assert.match(migration, /create table public\.activity_poll_votes/);
  assert.match(migration, /primary key \(poll_id, user_id, option_id\)/);
  assert.match(migration, /foreign key \(option_id, poll_id\)/);
  assert.match(voteFunction, /public\.can_access_activity_poll\(selected_plan_id\)/);
  assert.match(voteFunction, /selected_status <> 'open'/);
  assert.match(voteFunction, /requested_count > selected_max_choices/);
  assert.match(voteFunction, /option\.poll_id = p_poll_id and option\.id = any\(p_option_ids\)/);
  assert.match(voteFunction, /delete from public\.activity_poll_votes[\s\S]+?insert into public\.activity_poll_votes/);
  assert.match(migration, /create or replace function public\.close_activity_poll/);
});

test('results aggregate votes without exposing voter identities and browser roles get no anonymous access', () => {
  const resultsFunction = migration.match(/create or replace function public\.get_activity_polls\([\s\S]+?\n\$\$;/)?.[0] || '';
  assert.match(resultsFunction, /'total_voters'/);
  assert.match(resultsFunction, /'results_visible'/);
  assert.match(resultsFunction, /'viewer_option_ids'/);
  assert.match(resultsFunction, /'vote_count'/);
  assert.match(resultsFunction, /else 0\s+end/);
  const toolsUi = read('app/organizer-tools.js');
  assert.match(toolsUi, /const showResults = poll\.resultsVisible \|\| closed \|\| hasVoted/);
  assert.doesNotMatch(toolsUi, /const showResults =[^;]+poll\.canManage/);
  assert.doesNotMatch(resultsFunction, /'user_id'|'email'|'display_name'/);
  assert.match(migration, /create policy activity_poll_votes_read_own_ballot[\s\S]+?user_id = auth\.uid\(\)/);
  assert.match(migration, /revoke all on table public\.developer_profiles,[\s\S]+?from anon, authenticated/);
  assert.doesNotMatch(migration, /grant (?:select|insert|update|delete) on public\.(?:activity_polls|activity_poll_options|activity_poll_votes|marketplace_tools) to anon/i);
  assert.doesNotMatch(migration, /grant execute on function public\.(?:get_activity_polls|submit_activity_vote|create_activity_poll|install_marketplace_tool)\([^;]+\) to anon/i);
});

test('the organizer marketplace plan records payment, third-party runtime, privacy, and account decisions', () => {
  const plan = read('docs/organizer-tools-marketplace.zh-TW.md');
  assert.match(plan, /人物／項目投票/);
  assert.match(plan, /付費安裝目前會被拒絕/);
  assert.match(plan, /不允許上傳任意 JavaScript/);
  assert.match(plan, /不把 email、GitHub 名稱或固定 UUID 寫死/);
  assert.match(plan, /GitHub 403/);
  assert.match(plan, /RLS/);
});

test('activity check-in is seeded and preinstalled for existing and future communities', () => {
  const html = read('app/index.html');
  const toolsUi = read('app/organizer-tools.js');
  assert.match(checkinMigration, /tool_kind in \('native_poll', 'native_checkin', 'catalog_only'\)/);
  assert.match(checkinMigration, /'activity-check-in'[\s\S]+?'native_checkin'[\s\S]+?'published'/);
  assert.match(checkinMigration, /insert into public\.community_tool_installations[\s\S]+?select community\.id, tool\.id, community\.created_by/);
  assert.match(checkinMigration, /create trigger communities_preinstall_activity_checkin[\s\S]+?after insert on public\.communities/);
  assert.match(toolsUi, /builtInCheckin[\s\S]+?includedByDefault[\s\S]+?includedNoInstall/);
  assert.match(html, /<script src="\/qr-scanner\.js" defer><\/script>/);
  assert.match(read('app/friends.html'), /<script src="\/vendor\/qrcode-generator\.js" defer><\/script>/);
});

test('activity attendance RPCs require an organizer scan of a community participant QR', () => {
  const openFunction = checkinMigration.match(/create or replace function public\.open_activity_checkin\([\s\S]+?\n\$\$;/)?.[0] || '';
  const statusFunction = checkinMigration.match(/create or replace function public\.get_activity_checkin_status\([\s\S]+?\n\$\$;/)?.[0] || '';
  const scanFunction = checkinMigration.match(/create or replace function public\.check_in_activity_attendee\([\s\S]+?\n\$\$;/)?.[0] || '';
  const frontend = read('app/organizer-tools.js');
  const backend = read('app/backend.js');
  assert.match(checkinMigration, /alter table public\.activity_checkin_sessions enable row level security/);
  assert.match(checkinMigration, /alter table public\.activity_checkins enable row level security/);
  assert.match(checkinMigration, /revoke all on table public\.activity_checkin_sessions,[\s\S]+?public\.activity_checkins,[\s\S]+?from public, anon, authenticated/);
  assert.match(openFunction, /public\.can_manage_community\(selected_community_id\)/);
  assert.match(openFunction, /plan\.status = 'published'/);
  assert.match(statusFunction, /if not can_manage and not is_member then/);
  assert.match(statusFunction, /'attendees', case when can_manage then attendee_rows else '\[\]'::jsonb end/);
  assert.doesNotMatch(statusFunction, /'token'/);
  assert.match(scanFunction, /p_participant_code uuid/);
  assert.match(scanFunction, /from public\.friend_qr_codes as qr/);
  assert.match(scanFunction, /public\.can_manage_community\(selected_community_id\)/);
  assert.match(scanFunction, /participant_user_id = auth\.uid\(\)/);
  assert.match(scanFunction, /member\.user_id = participant_user_id/);
  assert.match(scanFunction, /session\.is_open/);
  assert.match(scanFunction, /insert into public\.activity_checkins \(plan_id, user_id, checked_in_by\)/);
  assert.match(checkinMigration, /grant execute on function public\.check_in_activity_attendee\(uuid, uuid\) to authenticated/);
  assert.doesNotMatch(checkinMigration, /grant (?:select|insert|update|delete) on public\.activity_checkins to anon/i);
  assert.doesNotMatch(checkinMigration, /function public\.check_in_activity\(/);
  assert.match(frontend, /data-checkin-toggle/);
  assert.match(frontend, /data-checkin-camera/);
  assert.match(frontend, /data-checkin-manual/);
  assert.doesNotMatch(frontend, /data-checkin-submit|checkin_token|checkinUrl/);
  assert.match(frontend, /data-checkin-remove/);
  assert.match(backend, /rpc\('get_activity_checkin_status'/);
  assert.match(backend, /rpc\('check_in_activity_attendee'/);
});

test('social event check-in is a separate friend-pair flow with consent and shared-event validation', () => {
  const socialFunction = checkinMigration.match(/create or replace function public\.record_social_activity_checkin\([\s\S]+?\n\$\$;/)?.[0] || '';
  const frontend = read('app/organizer-tools.js');
  const connect = read('app/connect.js');
  const backend = read('app/backend.js');
  assert.match(checkinMigration, /create table public\.social_activity_checkins/);
  assert.match(checkinMigration, /unique \(event_type, event_id, user_low, user_high\)/);
  assert.match(socialFunction, /public\.are_friends\(auth\.uid\(\), target_user_id\)/);
  assert.match(socialFunction, /public\.get_qr_meetup_options\(p_code\)/);
  assert.match(socialFunction, /insert into public\.social_activity_checkins/);
  assert.match(socialFunction, /'already_checked_in', inserted_rows = 0/);
  assert.match(checkinMigration, /revoke all on table public\.activity_checkin_sessions,[\s\S]+?public\.social_activity_checkins[\s\S]+?from public, anon, authenticated/);
  assert.match(checkinMigration, /grant execute on function public\.record_social_activity_checkin\(uuid, text, uuid\) to authenticated/);
  assert.match(connect, /window\.MeetUGoBackend\.recordSocialActivityCheckin\(/);
  assert.match(connect, /socialCheckinConsent/);
  assert.match(connect, /socialFriendStatus === 'friend'/);
  assert.match(connect, /connectFriendByCode\(friendCode\)/);
  assert.doesNotMatch(frontend, /socialCheckin|recordSocialActivityCheckin/);
  assert.match(backend, /rpc\('record_social_activity_checkin'/);
});

test('check-in roster and viewer state are cleared when the signed-in role or visible activities change', () => {
  const frontend = read('app/organizer-tools.js');
  const workspaceLoad = frontend.match(/async function load\(\{ force = false \} = \{\}\)[\s\S]+?async function handleInstall/)?.[0] || '';
  assert.match(workspaceLoad, /const activityIds = visibleActivities\(\)\.map\(\(activity\) => \[/);
  assert.match(workspaceLoad, /activity\.canViewRsvps === true/);
  assert.match(workspaceLoad, /ctx\.profile\?\.role \|\| 'member'/);
  assert.match(workspaceLoad, /if \(key !== lastLoadedKey\) \{[\s\S]+?polls = \[\];[\s\S]+?checkinStatus = null;[\s\S]+?checkinError = false;/);
});

test('activity scanning has no shared attendance token and preserves the selected activity route', () => {
  const app = read('app/app.js');
  const backend = read('app/backend.js');
  const html = read('app/index.html');
  assert.match(app, /url\.searchParams\.set\('activity', selectedToolActivityId\)/);
  assert.match(app, /url\.searchParams\.delete\('checkin_token'\)/);
  assert.match(app, /data-open-checkin=/);
  assert.match(app, /toolStoreController\?\.stopScanner\?\.\(\)/);
  assert.doesNotMatch(app, /selectedToolCheckinToken/);
  assert.doesNotMatch(backend, /redirectUrl\.searchParams\.set\('checkin_token'/);
  assert.match(backend, /checkInActivityAttendee/);
  assert.match(html, /<script src="\/qr-scanner\.js" defer><\/script>/);
});
