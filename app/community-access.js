(() => {
  function canAccessManager({ signedIn, role, hasManagedCommunities = false }) {
    return Boolean(signedIn && (['organizer', 'admin'].includes(role) || hasManagedCommunities));
  }

  function canManageCommunity({ signedIn, role, userId, community }) {
    if (!signedIn || !userId || !community?.cloud) return false;
    if (community.managerAccess === true) return true;
    if (role === 'admin') return true;
    if (role !== 'organizer') return false;
    return community.created_by === userId || community.memberRole === 'organizer';
  }

  function resolveManagedCommunity({ signedIn, role, userId, communityId, communities = [], hasManagedCommunities = false }) {
    if (!communityId || !canAccessManager({ signedIn, role, hasManagedCommunities })) return null;
    return communities.find((community) => community.id === communityId
      && canManageCommunity({ signedIn, role, userId, community })) || null;
  }

  const communityAccess = Object.freeze({ canAccessManager, canManageCommunity, resolveManagedCommunity });
  if (typeof window !== 'undefined') window.MeetUGoCommunityAccess = communityAccess;
  if (typeof module === 'object' && module.exports) module.exports = communityAccess;
})();
