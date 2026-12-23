(() => {
  function planTypeFor(event) {
    if (event?.friendPlan) return 'friends';
    if (event?.personal) return 'personal';
    if (event?.companionActivity) return 'companion';
    return event?.communityId ? 'activity' : 'personal';
  }

  function canEdit(event, { signedIn = false, userId = '' } = {}) {
    if (!event || event.sample) return false;
    if (event.localCreated && !event.cloud) return true;
    if (!signedIn || !userId) return false;
    if (event.personal) return event.userId === userId;
    if (event.friendPlan) return event.ownerId === userId;
    return Boolean(event.cloud && event.canManage);
  }

  const api = Object.freeze({ planTypeFor, canEdit });
  if (typeof window !== 'undefined') window.MeetUGoPlanEditor = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})();
