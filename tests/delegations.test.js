const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const delegations = require('../app/delegations.js');

const read = (file) => fs.readFileSync(path.join(__dirname, '..', file), 'utf8');
const migration = read('supabase/migrations/20261225165913_scoped_manager_delegation.sql');

test('community and activity permission lists are separate, allowlisted, and deduplicated', () => {
  assert.deepEqual(delegations.normalizePermissions([
    'edit_community', 'manage_members', 'not_a_permission', 'manage_members', 'edit_activity',
  ], 'community'), ['edit_community', 'manage_members']);
  assert.deepEqual(delegations.normalizePermissions([
    'edit_activity', 'manage_checkin', 'manage_tools', 'edit_activity',
  ], 'activity'), ['edit_activity', 'manage_checkin']);
  assert.deepEqual(delegations.COMMUNITY_PERMISSIONS, [
    'edit_community', 'manage_members', 'manage_activities', 'view_rsvps', 'manage_tools', 'manage_polls', 'manage_checkin',
  ]);
  assert.deepEqual(delegations.ACTIVITY_PERMISSIONS, ['edit_activity', 'view_rsvps', 'manage_polls', 'manage_checkin']);
});

test('delegated community access stays permission-specific while full managers retain their existing access', () => {
  const permissions = ['manage_members'];
  assert.equal(delegations.allowsCommunity({ permissions }, 'manage_members'), true);
  assert.equal(delegations.allowsCommunity({ permissions }, 'edit_community'), false);
  assert.equal(delegations.allowsCommunity({ fullManager: true }, 'edit_community'), true);
  assert.equal(delegations.hasCommunityManagerAccess({ permissions }), true);
  assert.equal(delegations.hasCommunityManagerAccess({ permissions: [] }), false);
  assert.equal(delegations.hasCommunityManagerAccess({ permissions: [], activityPermissions: ['manage_polls'] }), false);
});

test('pending or declined communities retain only delegated edit access, not activity-manager access', () => {
  const permissions = ['edit_community', 'manage_members', 'manage_activities', 'view_rsvps'];
  assert.deepEqual(delegations.communityPermissionsForStatus(permissions, 'active'), permissions);
  assert.deepEqual(delegations.communityPermissionsForStatus(permissions, 'pending'), ['edit_community']);
  assert.deepEqual(delegations.communityPermissionsForStatus(permissions, 'declined'), ['edit_community']);
  assert.deepEqual(delegations.communityPermissionsForStatus(permissions, 'archived'), []);
  assert.equal(delegations.hasCommunityManagerAccess({
    permissions: [], activityPermissions: ['manage_polls'],
  }), false);
});

test('activity scopes grant only their selected operations and preserve ordinary member tool access', () => {
  const pollManager = delegations.activityAccess({ activityPermissions: ['manage_polls'] });
  assert.equal(pollManager.canManagePolls, true);
  assert.equal(pollManager.canViewPolls, true);
  assert.equal(pollManager.canEdit, false);
  assert.equal(pollManager.canManageCheckin, false);
  assert.equal(pollManager.managerAccess, true);

  const rsvpViewer = delegations.activityAccess({ activityPermissions: ['view_rsvps'] });
  assert.equal(rsvpViewer.canViewRsvps, true);
  assert.equal(rsvpViewer.canViewPolls, false);
  assert.equal(rsvpViewer.canViewCheckin, false);
  assert.equal(rsvpViewer.managerAccess, true);

  const member = delegations.activityAccess({ joined: true });
  assert.equal(member.canViewPolls, true);
  assert.equal(member.canViewCheckin, true);
  assert.equal(member.canManagePolls, false);
  assert.equal(member.managerAccess, false);

  const activityEditor = delegations.activityAccess({ activityPermissions: ['edit_activity'] });
  assert.equal(activityEditor.canEdit, true);
  assert.equal(activityEditor.canManagePolls, false);
  assert.equal(activityEditor.canViewRsvps, false);
});

test('invitation records keep tokens hashed and accept only the defined scope and status shapes', () => {
  assert.match(migration, /create table public\.manager_invitations/);
  assert.match(migration, /scope_type text not null check \(scope_type in \('community', 'activity'\)\)/);
  assert.match(migration, /status text not null default 'pending' check \(status in \('pending', 'active', 'revoked'\)\)/);
  assert.match(migration, /status = 'active' and accepted_at is not null\)/);
  assert.match(migration, /invite_token_hash text not null check \(invite_token_hash ~ '\^\[0-9a-f\]\{32\}\$'\)/);
  assert.match(migration, /md5\(p_token::text\)/);
  assert.match(migration, /default \(now\(\) \+ interval '30 days'\)/);
  assert.match(migration, /scope_type = 'community'[\s\S]+?invitee_email_normalized is not null[\s\S]+?cardinality\(permissions\) between 1 and 7/);
  assert.match(migration, /scope_type = 'activity'[\s\S]+?plan_id is not null[\s\S]+?cardinality\(permissions\) between 1 and 4/);
  assert.match(migration, /Only an active community manager can invite community managers/);
  assert.match(migration, /Only a full community manager can invite activity delegates/);
  assert.match(migration, /not public\.can_manage_community\(p_community_id\)/);
  assert.match(migration, /revoke update\(status\) on public\.communities from authenticated/);
  assert.match(migration, /Only a different community can be invited to co-manage an activity/);
  assert.match(migration, /Sign in with the verified email address that received this invitation/);
  assert.match(migration, /A manager of the invited community must accept this invitation/);
  assert.match(migration, /revoke_manager_invitation\(p_invitation_id uuid\)/);
  const createInvitation = migration.match(/create or replace function public\.create_manager_invitation\([\s\S]+?\n\$\$;/)?.[0] || '';
  assert.match(createInvitation, /Only a full community manager can invite activity delegates/);
  assert.doesNotMatch(createInvitation, /public\.can_manage_activity_permission\(p_plan_id, source_community_id/);
});

test('community-target activity invitations stay limited to active target communities and active activities', () => {
  const functionBody = (name) => migration.match(new RegExp(
    `create or replace function public\\.${name}\\([\\s\\S]+?\\n\\$\\$;`,
  ))?.[0] || '';
  const managerAccess = functionBody('has_community_manager_access');
  const activityPermission = functionBody('can_manage_activity_permission');
  const invitations = functionBody('get_manager_invitations');
  const acceptance = functionBody('accept_manager_invitation');
  const rsvps = functionBody('get_activity_rsvps');

  assert.match(managerAccess, /delegate_community\.status = 'active'/);
  assert.match(activityPermission, /delegate_community\.status = 'active'/);
  assert.match(invitations, /delegate_community\.status = 'active'/);
  assert.match(acceptance, /The invited community is no longer active/);
  assert.match(rsvps, /join public\.communities as community[\s\S]+?community\.status = 'active'/);
  assert.match(rsvps, /plan\.status = 'published'/);
});

test('delegation authorization is enforced by database helpers, RLS policies, and guarded RPCs', () => {
  assert.match(migration, /create or replace function public\.can_manage_community_permission\(/);
  assert.match(migration, /create or replace function public\.can_manage_activity_permission\(/);
  assert.match(migration, /create or replace function public\.can_access_managed_activity\(/);
  assert.match(migration, /communities_update_as_manager[\s\S]+?can_manage_community_permission\(id, 'edit_community'\)/);
  assert.match(migration, /community_members_read_self_or_manager[\s\S]+?can_manage_community_permission\(community_id, 'manage_members'\)/);
  assert.match(migration, /community_members_leave_or_remove_member[\s\S]+?role = 'member'[\s\S]+?can_manage_community_permission\(community_id, 'manage_members'\)/);
  assert.match(migration, /plans_create_by_community_manager[\s\S]+?can_manage_community_permission\(community_id, 'manage_activities'\)/);
  assert.match(migration, /plans_update_by_community_manager[\s\S]+?can_manage_activity_permission\(id, community_id, 'edit_activity'\)/);
  assert.match(migration, /rsvps_read_self_or_community_manager[\s\S]+?can_manage_activity_permission\(plan\.id, plan\.community_id, 'view_rsvps'\)/);
  assert.match(migration, /if not public\.can_manage_community_permission\(p_community_id, 'manage_tools'\) then/);
  assert.match(migration, /can_manage_activity_permission\(p_plan_id, selected_community_id, 'manage_polls'\)/);
  assert.match(migration, /can_manage_activity_permission\(p_plan_id, selected_community_id, 'manage_checkin'\)/);
  assert.match(migration, /create or replace function public\.get_community_manager_roster\(/);
  assert.match(migration, /create or replace function public\.get_activity_rsvps\(/);
});

test('backend, invitation route, and UI expose scoped invitations without sending email', () => {
  const backend = read('app/backend.js');
  const app = read('app/app.js');
  const html = read('app/index.html');
  const tools = read('app/organizer-tools.js');
  assert.match(backend, /manager_invite/);
  assert.match(backend, /create_manager_invitation/);
  assert.match(backend, /accept_manager_invitation/);
  assert.match(backend, /revoke_manager_invitation/);
  assert.match(backend, /get_community_manager_roster/);
  assert.match(backend, /get_activity_registrations/);
  assert.doesNotMatch(backend, /getActivityRsvps|rpc\('get_activity_rsvps'/);
  assert.match(app, /function acceptManagerInvitationFromLocation\(\)/);
  const acceptance = app.match(/async function acceptManagerInvitationFromLocation\(\)[\s\S]+?async function refreshAccountWorkspace/)?.[0] || '';
  assert.match(acceptance, /needsCorrectAccount/);
  assert.match(acceptance, /if \(!needsCorrectAccount\) clearManagerInvitationFromUrl\(\)/);
  assert.match(app, /function openManagerInvitationDialog\(scopeType, scopeId\)/);
  assert.match(app, /communityPermissionsForStatus\([\s\S]+?row\.status/);
  const communityAccessMapping = app.match(/const managerAccess = Boolean\(account\.user[\s\S]+?\);\n      return \{/ )?.[0] || '';
  assert.match(communityAccessMapping, /hasCommunityManagerAccess\(\{[\s\S]+permissions: managerPermissions/);
  assert.doesNotMatch(communityAccessMapping, /activityPermissions/);
  assert.match(app, /if \(requestedView === 'manage'\)[\s\S]+?if \(!isSignedIn\(\)\)[\s\S]+?updateHistory: false/);
  assert.match(backend, /requestedView === 'manage'[\s\S]+?redirectUrl\.searchParams\.set\('view', 'manage'\)/);
  assert.match(app, /community\.canManageAll === true && activity\.managerAccess/);
  assert.match(app, /community\.canManageAll !== true/);
  const targetCommunityFilter = app.match(/const targetCommunities =[^;]+;/)?.[0] || '';
  assert.match(targetCommunityFilter, /community\.id !== context\.communityId/);
  assert.match(targetCommunityFilter, /community\.cloud && community\.status === 'active'/);
  assert.doesNotMatch(targetCommunityFilter, /canManageAll/);
  assert.match(app, /data-invite-activity=/);
  assert.match(app, /data-open-rsvps=/);
  assert.match(app, /navigator\.clipboard\.writeText\(link\)/);
  assert.match(app, /delegationDeliveryNote: 'MeetUGo does not send manager-invitation emails/);
  assert.match(html, /id="managerInvitationDialog"/);
  assert.match(html, /id="communityDelegationSection"/);
  assert.match(html, /id="communityMemberManagementSection"/);
  assert.match(tools, /community\.canManageTools === true/);
  assert.match(tools, /ctx\.canAccessCommunityManager === true/);
  assert.match(tools, /activity\.canManagePolls !== true/);
  assert.match(tools, /renderActivityRegistrationPanel/);
  assert.match(tools, /backend\.getActivityRegistrations/);
});

test('the organizer-attendance production baseline migration remains unchanged', () => {
  const execFileSync = require('node:child_process').execFileSync;
  assert.doesNotThrow(() => execFileSync('git', [
    'diff', '--quiet', 'HEAD', '--', 'supabase/migrations/20261223150551_20261223121500_activity_checkin_preinstalled.sql',
  ], { cwd: path.join(__dirname, '..'), stdio: 'ignore' }));
});
