const test = require('node:test');
const assert = require('node:assert/strict');
const communityAccess = require('../app/community-access.js');

const ownedByOtherOrganizer = {
  id: 'community-other',
  cloud: true,
  status: 'active',
  created_by: 'organizer-other',
  memberRole: 'member',
};
const ownPendingCommunity = {
  id: 'community-own',
  cloud: true,
  status: 'pending',
  created_by: 'organizer-current',
  memberRole: 'organizer',
};
const assignedCommunity = {
  id: 'community-assigned',
  cloud: true,
  status: 'active',
  created_by: 'organizer-other',
  memberRole: 'organizer',
};
const localCommunity = { id: 'local', cloud: false, created_by: 'organizer-current' };

const accessContext = (role, userId = 'organizer-current', signedIn = true) => ({ signedIn, role, userId });

test('guests and members cannot enter the community manager regardless of URL id', () => {
  for (const role of ['member', 'organizer', 'admin']) {
    assert.equal(communityAccess.canAccessManager({ signedIn: false, role }), false);
  }
  assert.equal(communityAccess.canAccessManager({ signedIn: true, role: 'member' }), false);
  for (const role of ['member', 'organizer', 'admin']) {
    assert.equal(communityAccess.resolveManagedCommunity({
      ...accessContext(role, 'untrusted-user', false),
      communityId: ownPendingCommunity.id,
      communities: [ownPendingCommunity],
    }), null);
  }
  assert.equal(communityAccess.resolveManagedCommunity({
    ...accessContext('member'),
    communityId: ownPendingCommunity.id,
    communities: [ownPendingCommunity],
  }), null);
});

test('organizers can resolve only their own or explicitly assigned cloud communities', () => {
  assert.equal(communityAccess.canManageCommunity({
    ...accessContext('organizer'),
    community: ownPendingCommunity,
  }), true);
  assert.equal(communityAccess.canManageCommunity({
    ...accessContext('organizer'),
    community: assignedCommunity,
  }), true);
  assert.equal(communityAccess.canManageCommunity({
    ...accessContext('organizer'),
    community: ownedByOtherOrganizer,
  }), false);
  assert.equal(communityAccess.canManageCommunity({
    ...accessContext('organizer'),
    community: localCommunity,
  }), false);
  assert.equal(communityAccess.resolveManagedCommunity({
    ...accessContext('organizer'),
    communityId: ownedByOtherOrganizer.id,
    communities: [ownPendingCommunity, ownedByOtherOrganizer],
  }), null);
});

test('delegated members can enter only a workspace returned with scoped manager access', () => {
  const delegatedCommunity = {
    id: 'delegated-community',
    cloud: true,
    status: 'active',
    created_by: 'organizer-other',
    managerAccess: true,
    managerPermissions: ['manage_members'],
  };
  assert.equal(communityAccess.canAccessManager({
    signedIn: true,
    role: 'member',
    hasManagedCommunities: true,
  }), true);
  assert.equal(communityAccess.resolveManagedCommunity({
    ...accessContext('member'),
    communityId: delegatedCommunity.id,
    communities: [delegatedCommunity],
    hasManagedCommunities: true,
  }), delegatedCommunity);
  assert.equal(communityAccess.resolveManagedCommunity({
    ...accessContext('member'),
    communityId: 'another-community',
    communities: [delegatedCommunity],
    hasManagedCommunities: true,
  }), null);
});

test('admins can manage cloud communities but not local-only records', () => {
  assert.equal(communityAccess.canManageCommunity({
    ...accessContext('admin', 'admin-user'),
    community: ownedByOtherOrganizer,
  }), true);
  assert.equal(communityAccess.canManageCommunity({
    ...accessContext('admin', 'admin-user'),
    community: localCommunity,
  }), false);
  assert.equal(communityAccess.canManageCommunity({
    ...accessContext('admin', ''),
    community: ownedByOtherOrganizer,
  }), false);
});

test('a deep-link id resolves only when both the id and role-based access match', () => {
  const records = [ownPendingCommunity, ownedByOtherOrganizer];
  assert.equal(communityAccess.resolveManagedCommunity({
    ...accessContext('organizer'),
    communityId: ownPendingCommunity.id,
    communities: records,
  }), ownPendingCommunity);
  assert.equal(communityAccess.resolveManagedCommunity({
    ...accessContext('organizer'),
    communityId: 'missing-id',
    communities: records,
  }), null);
});
