const test = require('node:test');
const assert = require('node:assert/strict');
const intentPresentation = require('../app/intent-presentation.js');

test('offers “looking for company” when nobody else is looking', () => {
  const empty = intentPresentation.forEvent({ intent: '', interestCounts: { together: 0 } });
  assert.equal(empty.hasOtherPeopleLooking, false);
  assert.equal(empty.statusKey, 'intentEmptyStatus');
  assert.equal(empty.togetherButtonKey, 'intentTogetherButton');

  const onlyMe = intentPresentation.forEvent({ intent: 'together', interestCounts: { together: 1 } });
  assert.equal(onlyMe.hasOtherPeopleLooking, false);
  assert.equal(onlyMe.statusKey, 'intentTogetherStatus');
  assert.equal(onlyMe.togetherButtonKey, 'intentTogetherSelected');
});

test('offers “join them” when another person is looking for company', () => {
  const anotherPerson = intentPresentation.forEvent({ intent: '', interestCounts: { together: 1 } });
  assert.equal(anotherPerson.hasOtherPeopleLooking, true);
  assert.equal(anotherPerson.otherLookingCount, 1);
  assert.equal(anotherPerson.togetherButtonKey, 'intentTogetherJoinButton');

  const joining = intentPresentation.forEvent({ intent: 'together', interestCounts: { together: 2 } });
  assert.equal(joining.statusKey, 'intentTogetherJoinedStatus');
  assert.equal(joining.togetherButtonKey, 'intentTogetherJoinedSelected');
});

test('keeps the interested-but-unconfirmed response distinct from joining', () => {
  const presentation = intentPresentation.forEvent({ intent: 'going', interestCounts: { together: 1 } });
  assert.equal(presentation.statusKey, 'intentGoingStatus');
  assert.equal(presentation.goingButtonKey, 'intentGoingSelected');
  assert.equal(presentation.togetherButtonKey, 'intentTogetherJoinButton');
});

test('treats missing or invalid public counts as no other people looking', () => {
  assert.equal(intentPresentation.forEvent({ intent: '' }).hasOtherPeopleLooking, false);
  for (const together of ['invalid', Number.NaN, Number.POSITIVE_INFINITY]) {
    assert.equal(intentPresentation.forEvent({ intent: '', interestCounts: { together } }).hasOtherPeopleLooking, false);
  }
});
