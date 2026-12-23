const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const organizerTools = require('../app/organizer-tools.js');

const read = (file) => fs.readFileSync(path.join(__dirname, '..', file), 'utf8');
const migration = read('supabase/migrations/20261223105528_organizer_tools_marketplace_voting.sql');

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

test('only a manager can install a published free native tool into an active community', () => {
  const tool = { status: 'published', pricing_model: 'free', tool_kind: 'native_poll' };
  const activeCommunity = { status: 'active', canManage: true };
  assert.equal(organizerTools.canInstall(tool, activeCommunity, false), true);
  assert.equal(organizerTools.canInstall(tool, activeCommunity, true), false);
  assert.equal(organizerTools.canInstall({ ...tool, pricing_model: 'paid' }, activeCommunity, false), false);
  assert.equal(organizerTools.canInstall({ ...tool, status: 'draft' }, activeCommunity, false), false);
  assert.equal(organizerTools.canInstall(tool, { ...activeCommunity, status: 'pending' }, false), false);
  assert.equal(organizerTools.canInstall(tool, { ...activeCommunity, canManage: false }, false), false);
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
  assert.match(app, /query\.get\('view'\) === 'tools'/);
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
