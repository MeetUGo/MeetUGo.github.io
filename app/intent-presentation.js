(() => {
  function forEvent(event) {
    const intent = event?.intent || '';
    const parsedCount = Number(event?.interestCounts?.together);
    const count = Number.isFinite(parsedCount) ? Math.max(0, parsedCount) : 0;
    const otherLookingCount = Math.max(0, count - (intent === 'together' ? 1 : 0));
    const hasOtherPeopleLooking = otherLookingCount > 0;

    return Object.freeze({
      hasOtherPeopleLooking,
      otherLookingCount,
      statusKey: intent === 'going'
        ? 'intentGoingStatus'
        : intent === 'together'
          ? hasOtherPeopleLooking ? 'intentTogetherJoinedStatus' : 'intentTogetherStatus'
          : 'intentEmptyStatus',
      goingButtonKey: intent === 'going' ? 'intentGoingSelected' : 'intentGoingButton',
      togetherButtonKey: intent === 'together'
        ? hasOtherPeopleLooking ? 'intentTogetherJoinedSelected' : 'intentTogetherSelected'
        : hasOtherPeopleLooking ? 'intentTogetherJoinButton' : 'intentTogetherButton',
    });
  }

  const api = Object.freeze({ forEvent });
  if (typeof window !== 'undefined') window.MeetUGoIntentPresentation = api;
  if (typeof module === 'object' && module.exports) module.exports = api;
})();
