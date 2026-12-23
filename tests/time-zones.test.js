const test = require('node:test');
const assert = require('node:assert/strict');
const timeZones = require('../app/time-zones.js');

test('device time zone is valid and included in the selectable zones', () => {
  const detected = timeZones.deviceTimeZone();
  assert.equal(timeZones.isValidTimeZone(detected), true);
  assert.ok(timeZones.supportedTimeZones().includes(detected));
  assert.ok(timeZones.supportedTimeZones().includes('UTC'));
});

test('network time-zone lookup accepts only a valid IANA zone and sends no referrer or credentials', async () => {
  let request;
  const detected = await timeZones.networkTimeZone(async (url, options) => {
    request = { url, options };
    return { ok: true, text: async () => '\nAsia/Ho_Chi_Minh\n' };
  });
  assert.equal(detected, 'Asia/Ho_Chi_Minh');
  assert.equal(request.url, 'https://ipapi.co/timezone/');
  assert.equal(request.options.credentials, 'omit');
  assert.equal(request.options.referrerPolicy, 'no-referrer');
});

test('network time-zone lookup falls back safely for invalid responses and failures', async () => {
  assert.equal(await timeZones.networkTimeZone(async () => ({ ok: true, text: async () => 'unknown-zone' })), null);
  assert.equal(await timeZones.networkTimeZone(async () => ({ ok: false, text: async () => '429' })), null);
  assert.equal(await timeZones.networkTimeZone(async () => { throw new Error('offline'); }), null);
  assert.equal(await timeZones.networkTimeZone(null), null);
});

test('local date-time is converted using the selected IANA time zone', () => {
  assert.equal(
    timeZones.localDateTimeToIso('2027-01-02T09:00', 'Asia/Ho_Chi_Minh'),
    '2027-01-02T02:00:00.000Z',
  );
  assert.equal(
    timeZones.localDateTimeToIso('2027-01-02T09:00', 'America/New_York'),
    '2027-01-02T14:00:00.000Z',
  );
  assert.equal(
    timeZones.localDateTimeToIso('2027-07-02T09:00', 'America/New_York'),
    '2027-07-02T13:00:00.000Z',
  );
});

test('instant is converted back to the selected zone for datetime-local input', () => {
  assert.equal(
    timeZones.instantToLocalDateTime('2027-01-02T02:00:00.000Z', 'Asia/Ho_Chi_Minh'),
    '2027-01-02T09:00',
  );
  assert.equal(
    timeZones.instantToLocalDateTime('2027-01-02T14:00:00.000Z', 'America/New_York'),
    '2027-01-02T09:00',
  );
});

test('nonexistent wall-clock times are rejected across DST and date-line gaps', () => {
  assert.equal(timeZones.localDateTimeToIso('2026-03-08T02:30', 'America/New_York'), null);
  assert.equal(timeZones.localDateTimeToIso('2026-10-04T02:15', 'Australia/Lord_Howe'), null);
  assert.equal(timeZones.localDateTimeToIso('2011-12-30T12:00', 'Pacific/Apia'), null);
});

test('ambiguous fall-back wall-clock times use the earlier occurrence', () => {
  assert.equal(
    timeZones.localDateTimeToIso('2026-11-01T01:30', 'America/New_York'),
    '2026-11-01T05:30:00.000Z',
  );
  assert.equal(
    timeZones.localDateTimeToIso('2026-04-05T01:45', 'Australia/Lord_Howe'),
    '2026-04-04T14:45:00.000Z',
  );
});

test('date display includes the requested zone and its offset at that instant', () => {
  const value = timeZones.formatDateParts(
    '2027-01-02T02:00:00.000Z',
    'Asia/Ho_Chi_Minh',
    'en-US',
  );
  assert.equal(value.timeZone, 'Asia/Ho_Chi_Minh');
  assert.match(value.timeZoneLabel, /Asia\/Ho_Chi_Minh/);
  assert.match(value.timeZoneLabel, /GMT\+7/);
  assert.match(value.time, /9:00/);
});

test('invalid zones and invalid wall-clock values are handled safely', () => {
  assert.equal(timeZones.isValidTimeZone('Not/AZone'), false);
  assert.equal(timeZones.localDateTimeToIso('not-a-date', 'UTC'), null);
  assert.equal(timeZones.localDateTimeToIso('2027-02-30T12:00', 'UTC'), null);
});
