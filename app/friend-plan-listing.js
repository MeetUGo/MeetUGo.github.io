(() => {
  function isInMySchedule(event, userId, signedIn) {
    if (!event?.friendPlan || !signedIn || !userId) return false;
    if (event.ownerId === userId) return true;
    if (!Array.isArray(event.friendPlanInviteeIds) || !event.friendPlanInviteeIds.includes(userId)) return false;
    return event.intent !== 'not_going';
  }

  const api = Object.freeze({ isInMySchedule });
  if (typeof window !== 'undefined') window.MeetUGoFriendPlanListing = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})();
