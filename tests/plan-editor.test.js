const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const planEditor = require('../app/plan-editor.js');

const signedInAs = (userId) => ({ signedIn: true, userId });

test('plan type stays tied to its storage model while editing', () => {
  assert.equal(planEditor.planTypeFor({ personal: true }), 'personal');
  assert.equal(planEditor.planTypeFor({ friendPlan: true }), 'friends');
  assert.equal(planEditor.planTypeFor({ companionActivity: true }), 'companion');
  assert.equal(planEditor.planTypeFor({ communityId: 'community-1' }), 'activity');
  assert.equal(planEditor.planTypeFor({ localCreated: true, communityId: 'local-community' }), 'activity');
  assert.equal(planEditor.planTypeFor({ localCreated: true }), 'personal');
});

test('only the personal-plan owner or a local creator can edit a personal plan', () => {
  const personalPlan = { personal: true, userId: 'owner-1', cloud: true };
  assert.equal(planEditor.canEdit(personalPlan, signedInAs('owner-1')), true);
  assert.equal(planEditor.canEdit(personalPlan, signedInAs('other-1')), false);
  assert.equal(planEditor.canEdit(personalPlan), false);
  assert.equal(planEditor.canEdit({ personal: true, localCreated: true }), true);
});

test('only the owner can edit a friends-only plan', () => {
  const friendPlan = { friendPlan: true, ownerId: 'owner-1', cloud: true };
  assert.equal(planEditor.planTypeFor(friendPlan), 'friends');
  assert.equal(planEditor.canEdit(friendPlan, signedInAs('owner-1')), true);
  assert.equal(planEditor.canEdit(friendPlan, signedInAs('invitee-1')), false);
  assert.equal(planEditor.canEdit(friendPlan), false);
});

test('cloud community and companion plans require the existing manager permission', () => {
  assert.equal(planEditor.canEdit({ cloud: true, canManage: true }, signedInAs('organizer-1')), true);
  assert.equal(planEditor.canEdit({ cloud: true, canManage: false }, signedInAs('organizer-1')), false);
  assert.equal(planEditor.canEdit({ cloud: true, companionActivity: true, canManage: true }, signedInAs('admin-1')), true);
  assert.equal(planEditor.canEdit({ cloud: true, canManage: true }), false);
});

test('sample plans remain read-only and local-created plans can be edited offline', () => {
  assert.equal(planEditor.canEdit({ sample: true, localCreated: true }), false);
  assert.equal(planEditor.canEdit({ localCreated: true, cloud: false }), true);
  assert.equal(planEditor.canEdit({ localCreated: true, cloud: true }), false);
});

test('community reassignment migration adds only its authenticated column grant', () => {
  const migrationPath = path.join(__dirname, '../supabase/migrations/20261222063502_plan_edit_community_assignment.sql');
  const migration = fs.readFileSync(migrationPath, 'utf8');
  assert.match(migration, /^grant update \(community_id\) on public\.plans to authenticated;$/m);
  assert.doesNotMatch(migration, /grant update on public\.plans\b/i);
  assert.doesNotMatch(migration, /drop policy|disable row level security|to anon/i);
});
