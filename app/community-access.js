(() => {
  function canAccessManager({ signedIn, role }) {
    return Boolean(signedIn && ['organizer', 'admin'].includes(role));
  }

  function canManageCommunity({ signedIn, role, userId, community }) {
    if (!canAccessManager({ signedIn, role }) || !userId || !community?.cloud) return false;
    if (role === 'admin') return true;
    if (role !== 'organizer') return false;
    return community.created_by === userId || community.memberRole === 'organizer';
  }

  function resolveManagedCommunity({ signedIn, role, userId, communityId, communities = [] }) {
    if (!communityId || !canAccessManager({ signedIn, role })) return null;
    return communities.find((community) => community.id === communityId
      && canManageCommunity({ signedIn, role, userId, community })) || null;
  }

  const communityAccess = Object.freeze({ canAccessManager, canManageCommunity, resolveManagedCommunity });
  if (typeof window !== 'undefined') window.MeetUGoCommunityAccess = communityAccess;
  if (typeof module === 'object' && module.exports) module.exports = communityAccess;
})();
