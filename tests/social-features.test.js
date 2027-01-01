const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const mapPicker = require('../app/map-picker.js');
const planDetail = require('../app/plan-detail.js');

const read = (file) => fs.readFileSync(path.join(__dirname, '..', file), 'utf8');

test('map coordinate projection round-trips locations at multiple zoom levels', () => {
  for (const zoom of [2, 8, 13, 19]) {
    for (const [latitude, longitude] of [[10.7769, 106.7009], [37.7749, -122.4194], [-33.8688, 151.2093]]) {
      const projected = mapPicker.project(latitude, longitude, zoom);
      const restored = mapPicker.unproject(projected.x, projected.y, zoom);
      assert.ok(Math.abs(restored.latitude - latitude) < 1e-8);
      assert.ok(Math.abs(restored.longitude - longitude) < 1e-8);
    }
  }
  assert.deepEqual(mapPicker.normalizeCoordinates('10.2', '106.3'), { latitude: 10.2, longitude: 106.3 });
  assert.equal(mapPicker.normalizeCoordinates(null, null), null);
  assert.equal(mapPicker.normalizeCoordinates(undefined, undefined), null);
  assert.equal(mapPicker.normalizeCoordinates('', ''), null);
  assert.equal(mapPicker.normalizeCoordinates(' ', '106.3'), null);
  assert.equal(mapPicker.normalizeCoordinates('0', '0'), null);
  assert.equal(mapPicker.normalizeCoordinates('91', '106.3'), null);
  assert.equal(mapPicker.normalizeCoordinates('10.2', '-181'), null);
});

test('the plan form loads the picker, persists coordinate fields, and supports keyboard navigation', () => {
  const html = read('app/index.html');
  const app = read('app/app.js');
  const picker = read('app/map-picker.js');
  const backend = read('app/backend.js');

  assert.match(html, /<script src="\/map-picker\.js" defer><\/script>/);
  assert.match(html, /id="locationMap"[^>]*tabindex="0"/);
  assert.match(html, /id="eventLatitude" name="latitude"/);
  assert.match(html, /id="eventLongitude" name="longitude"/);
  assert.match(picker, /https:\/\/nominatim\.openstreetmap\.org\/search/);
  assert.match(picker, /data-map-zoom/);
  assert.match(picker, /ArrowLeft[\s\S]+ArrowRight[\s\S]+ArrowUp[\s\S]+ArrowDown/);
  assert.match(picker, /locationInput\.addEventListener\('input',[\s\S]+?selected = null;[\s\S]+?updateInputs\(\)/);
  assert.match(app, /window\.MeetUGoMapPicker\.create/);
  assert.match(app, /locationField\.value !== previousLocation[\s\S]+?mapPicker\?\.setValue\('', '', locationField\.value\)/);
  assert.match(app, /latitude: String\(form\.get\('latitude'\)/);
  assert.match(backend, /latitude,longitude/);
  assert.match(backend, /function locationCoordinates\(values\)/);
  assert.match(backend, /latitude === 0 && longitude === 0/);
});

test('friends-only plans have owner editing, selected invitees, RSVP actions, and localized copy', () => {
  const html = read('app/index.html');
  const app = read('app/app.js');
  const editor = read('app/plan-editor.js');
  const backend = read('app/backend.js');

  assert.match(html, /id="planTypeFriends"[^>]*value="friends"/);
  assert.match(html, /id="friendInviteeList"/);
  assert.match(app, /data-friend-plan-response/);
  assert.match(app, /const isFriendPlanOwner = isFriendsPlan && isSignedIn\(\) && event\.ownerId === account\.user\.id/);
  assert.match(app, /backend\.createFriendPlan/);
  assert.match(app, /backend\.updateFriendPlan/);
  assert.match(app, /backend\.respondToFriendPlan/);
  assert.match(editor, /if \(event\.friendPlan\) return event\.ownerId === userId/);
  assert.match(backend, /rpc\('create_friend_plan'/);
  assert.match(backend, /rpc\('update_friend_plan'/);
  assert.match(backend, /rpc\('delete_friend_plan'/);
  assert.match(backend, /rpc\('respond_to_friend_plan'/);
  for (const key of ['friendPlanOptionTitle', 'friendPlanFootnote', 'friendPlanJoinedToast', 'friendPlanMaxInvitees']) {
    assert.match(app, new RegExp(`${key}:`, 'g'));
  }
});

test('friends-only plan tables are RLS-protected and expose no anonymous table or RSVP writes', () => {
  const migration = read('supabase/migrations/20261223013338_maps_sharing_and_friend_features.sql');
  assert.match(migration, /alter table public\.friend_plans enable row level security/i);
  assert.match(migration, /create policy friend_plans_read_owner_or_selected_friend/i);
  assert.match(migration, /create policy friend_plan_invitees_read_owner_or_current_friend/i);
  assert.match(migration, /create policy friend_plan_rsvps_read_owner_or_current_friend/i);
  assert.match(migration, /public\.is_friend_plan_invitee\(id\)/i);
  assert.match(migration, /revoke all on table public\.friend_plans, public\.friend_plan_invitees, public\.friend_plan_rsvps from anon, authenticated/i);
  assert.match(migration, /grant select on public\.friend_plans to authenticated/i);
  assert.match(migration, /function public\.is_friend_plan_invitee\(target_plan_id uuid\)/i);
  assert.doesNotMatch(migration, /function public\.is_friend_plan_invitee\(target_plan_id uuid, target_user_id uuid\)/i);
  const statements = migration.split(';');
  for (const table of ['plans', 'companion_plans', 'personal_plans', 'friend_plans']) {
    const constraint = statements.find((statement) =>
      new RegExp(`(?:alter|create) table public\\.${table}\\b`, 'i').test(statement)
      && new RegExp(`constraint ${table}_location_coordinates_check`, 'i').test(statement));
    assert.ok(constraint, `${table} must declare its own coordinate constraint`);
    assert.match(constraint, /\(latitude is null and longitude is null\)/i);
    assert.match(constraint, /latitude is not null and longitude is not null/i);
    assert.match(constraint, /latitude between -90 and 90/i);
    assert.match(constraint, /longitude between -180 and 180/i);
  }
  assert.doesNotMatch(migration, /grant (?:select|insert|update|delete) on public\.friend_plans to anon/i);
  assert.doesNotMatch(migration, /grant (?:insert|update|delete) on public\.friend_plan_(?:invitees|rsvps) to authenticated/i);
  assert.match(migration, /create or replace function public\.delete_friend_plan\(p_plan_id uuid\)/i);
  assert.match(migration, /grant execute on function public\.delete_friend_plan\(uuid\) to authenticated/i);
  const deletePlan = migration.match(/create or replace function public\.delete_friend_plan\(p_plan_id uuid\)([\s\S]+?)\$\$;/i)?.[1] || '';
  assert.match(deletePlan, /delete from public\.friend_plans where id = p_plan_id and owner_user_id = auth\.uid\(\);\s*if not found[\s\S]+?delete from public\.friend_encounters/i);
  assert.doesNotMatch(migration, /grant execute on function public\.are_friends\(uuid, uuid\) to/i);
  assert.match(migration, /scanner_user_id uuid references auth\.users \(id\) on delete cascade/i);
  assert.match(migration, /guest_contact_id uuid references public\.friend_guest_contacts \(id\) on delete cascade/i);
  assert.match(migration, /claimed_by_user_id uuid references auth\.users \(id\) on delete cascade/i);
  assert.match(migration, /delete from public\.friend_encounters[\s\S]+?delete from public\.friend_guest_contacts/i);
});

test('QR and guest flows protect private schedule data and guest email', () => {
  const migration = read('supabase/migrations/20261223013338_maps_sharing_and_friend_features.sql');
  const backend = read('app/backend.js');
  const connect = read('app/connect.js');
  const contactsFunction = migration.match(/create or replace function public\.get_my_guest_friend_contacts\([\s\S]+?\n\$\$;/i)?.[0] || '';
  const guestScanFunction = migration.match(/create or replace function public\.record_guest_friend_scan\([\s\S]+?\n\$\$;/i)?.[0] || '';
  const qrOptionsFunction = migration.match(/create or replace function public\.get_qr_meetup_options\([\s\S]+?\n\$\$;/i)?.[0] || '';

  assert.match(migration, /returns table \(guest_contact_id uuid, should_send_invite boolean\)/i);
  assert.match(migration, /p_consent is not true/i);
  assert.match(migration, /char_length\(normalized_email\) > 254/i);
  const emailPattern = guestScanFunction.match(/normalized_email !~ '([^']+)'/)?.[1];
  assert.ok(emailPattern?.includes('\\.'), 'email validation must escape the literal dot');
  assert.equal(emailPattern?.split('\\').length - 1, 1, 'email validation must contain one dot escape');
  const emailFix = read('supabase/migrations/20261223013500_fix_guest_email_regex.sql');
  const fixedEmailPattern = emailFix.match(/normalized_email !~ '([^']+)'/)?.[1];
  assert.equal(fixedEmailPattern, emailPattern);
  assert.match(guestScanFunction, /on conflict do nothing/i);
  assert.match(backend, /auth\.signInWithOtp\(/);
  assert.match(connect, /requestGuestFriendInvite\(email, displayName, friendCode, language\)/);
  assert.match(migration, /email_confirmed_at is not null/i);
  assert.match(contactsFunction, /returns table \(id uuid, display_name text, status text, claimed_by_user_id uuid, created_at timestamptz\)/i);
  assert.doesNotMatch(contactsFunction, /returns table[^\n]*email/i);
  assert.match(qrOptionsFunction, /auth\.uid\(\) is not null/i);
  assert.match(qrOptionsFunction, /list_meetup_options_for_user\(auth\.uid\(\)\) as scanner_option/i);
  assert.match(qrOptionsFunction, /scanner_option\.event_type = options\.event_type[\s\S]+?scanner_option\.event_id = options\.event_id/i);
  assert.match(migration, /grant execute on function public\.get_qr_meetup_options\(uuid\) to authenticated/i);
  assert.doesNotMatch(migration, /grant execute on function public\.get_qr_meetup_options\(uuid\) to anon/i);
  assert.match(backend, /rpc\('get_qr_meetup_options'/);
  assert.match(connect, /backend\.getQrMeetupOptions\(friendCode\)/);
});

test('social check-in offers add-friend or a friend-pair check-in from the existing QR flow', () => {
  const friendsHtml = read('app/friends.html');
  const friendsPage = read('app/friends-page.js');
  const connectHtml = read('app/connect.html');
  const connect = read('app/connect.js');
  const copy = read('app/social-copy.js');
  const backend = read('app/backend.js');
  const app = read('app/app.js');
  const migration = read('supabase/migrations/20261223150551_20261223121500_activity_checkin_preinstalled.sql');

  assert.match(friendsHtml, /id="socialCheckinEvent"/);
  assert.match(friendsHtml, /<script src="\/qr-scanner\.js" defer><\/script>/);
  assert.match(friendsPage, /backend\.getMyMeetupOptions\(\)/);
  assert.match(friendsPage, /social_event_type/);
  assert.match(friendsPage, /social_event_id/);
  assert.match(app, /connectUrl\.searchParams\.set\('social_event_type'/);
  assert.match(app, /connectUrl\.searchParams\.set\('social_event_id'/);
  assert.match(backend, /redirectUrl\.searchParams\.set\('social_event_type'/);
  assert.match(backend, /redirectUrl\.searchParams\.set\('social_event_id'/);
  assert.match(friendsPage, /window\.MeetUGoQrScanner\.create/);
  assert.match(connectHtml, /id="socialCheckinConsent"/);
  assert.match(connectHtml, /id="socialCheckinUnavailable"/);
  assert.match(connect, /window\.MeetUGoBackend\.getQrMeetupOptions\(friendCode\)/);
  assert.match(connect, /window\.MeetUGoBackend\.getMyFriends\(\)/);
  assert.match(connect, /connectFriendByCode\(friendCode\)/);
  assert.match(connect, /recordSocialActivityCheckin\(/);
  assert.match(connect, /socialFriendStatus === 'friend'/);
  assert.match(connect, /socialCheckinConsent/);
  assert.match(connect, /friendsResult\.status !== 'fulfilled' \? 'unknown'/);
  assert.match(connect, /socialCheckinLoadFailed/);
  assert.match(backend, /rpc\('record_social_activity_checkin'/);
  assert.match(migration, /public\.are_friends\(auth\.uid\(\), target_user_id\)/);
  assert.match(migration, /public\.get_qr_meetup_options\(p_code\)/);
  for (const key of ['socialCheckinTitle', 'socialCheckinNoEvents', 'socialCheckinAddFriend', 'socialCheckinRequestSent', 'socialCheckinRequestIncoming', 'socialCheckinButton', 'socialCheckinDone', 'socialCheckinSaved', 'socialCheckinConsent', 'socialCheckinLoadFailed', 'working']) {
    const matches = copy.match(new RegExp(`${key}:`, 'g')) || [];
    assert.equal(matches.length, 3, `${key} should be localized in all three languages`);
  }
});

test('the shared QR scanner filters scans, decodes image input, and releases camera tracks on stop', async () => {
  const modulePath = require.resolve('../app/qr-scanner.js');
  const previousWindow = global.window;
  const track = { stopped: false, stop() { this.stopped = true; } };
  const video = { hidden: true, readyState: 4, srcObject: null, play: async () => {} };
  class FakeBarcodeDetector {
    constructor() {}
    async detect() { return [{ rawValue: 'not-a-friend-code' }, { rawValue: 'friend-uuid' }]; }
  }
  let scheduledFrame = null;
  global.window = {
    BarcodeDetector: FakeBarcodeDetector,
    createImageBitmap: async () => ({ close() {} }),
    requestAnimationFrame: (callback) => { scheduledFrame = callback; return 1; },
    cancelAnimationFrame() {},
    HTMLMediaElement: { HAVE_CURRENT_DATA: 2 },
  };
  delete require.cache[modulePath];
  try {
    const scannerApi = require(modulePath);
    assert.equal(scannerApi.supported(), true);
    const imageScanner = scannerApi.create({ accept: (value) => value === 'friend-uuid' });
    assert.equal(await imageScanner.scanImage({}), 'friend-uuid');

    const oldNavigator = global.navigator;
    Object.defineProperty(global, 'navigator', {
      configurable: true,
      value: { mediaDevices: { getUserMedia: async () => ({ getTracks: () => [track] }) } },
    });
    try {
      let scanned = '';
      const cameraScanner = scannerApi.create({ video, accept: (value) => value === 'friend-uuid', onScan: (value) => { scanned = value; } });
      await cameraScanner.start();
      assert.equal(cameraScanner.isScanning, true);
      assert.equal(typeof scheduledFrame, 'function');
      await scheduledFrame();
      assert.equal(cameraScanner.isScanning, false);
      assert.equal(track.stopped, true);
      assert.equal(video.hidden, true);
      assert.equal(scanned, 'friend-uuid');
    } finally {
      if (oldNavigator === undefined) delete global.navigator;
      else Object.defineProperty(global, 'navigator', { configurable: true, value: oldNavigator });
    }
  } finally {
    delete require.cache[modulePath];
    if (previousWindow === undefined) delete global.window;
    else global.window = previousWindow;
  }
});

test('stopping the shared QR scanner while camera startup is pending releases the late stream', async () => {
  const modulePath = require.resolve('../app/qr-scanner.js');
  const previousWindow = global.window;
  const oldNavigator = global.navigator;
  let resolveStream;
  const track = { stopped: false, stop() { this.stopped = true; } };
  const video = { hidden: true, readyState: 0, srcObject: null, play: async () => {} };
  class FakeBarcodeDetector { constructor() {} async detect() { return []; } }
  global.window = {
    BarcodeDetector: FakeBarcodeDetector,
    requestAnimationFrame: () => 1,
    cancelAnimationFrame() {},
    HTMLMediaElement: { HAVE_CURRENT_DATA: 2 },
  };
  Object.defineProperty(global, 'navigator', {
    configurable: true,
    value: { mediaDevices: { getUserMedia: () => new Promise((resolve) => { resolveStream = resolve; }) } },
  });
  delete require.cache[modulePath];
  try {
    const scanner = require(modulePath).create({ video });
    const starting = scanner.start();
    assert.equal(scanner.isStarting, true);
    scanner.stop();
    assert.equal(scanner.isStarting, false);
    resolveStream({ getTracks: () => [track] });
    await starting;
    assert.equal(track.stopped, true);
    assert.equal(scanner.isScanning, false);
    assert.equal(video.srcObject, null);
    assert.equal(video.hidden, true);
  } finally {
    delete require.cache[modulePath];
    if (oldNavigator === undefined) delete global.navigator;
    else Object.defineProperty(global, 'navigator', { configurable: true, value: oldNavigator });
    if (previousWindow === undefined) delete global.window;
    else global.window = previousWindow;
  }
});

test('public share pages validate published public records and omit missing map coordinates', () => {
  const html = read('app/share.html');
  const page = read('app/share.js');
  const mapHelper = read('app/plan-detail.js');
  const app = read('app/app.js');

  assert.match(html, /id="shareState"/);
  assert.match(html, /src="\/plan-detail\.js" defer/);
  assert.match(page, /\.eq\('status', 'published'\)/);
  assert.match(page, /\.eq\('community\.visibility', 'public'\)/);
  assert.match(page, /\.eq\('community\.status', 'active'\)/);
  assert.match(page, /const getMapLinks = window\.MeetUGoPlanDetail\?\.mapLinks/);
  assert.match(mapHelper, /if \(!rawLatitude \|\| !rawLongitude\) return null/);
  assert.equal(planDetail.mapLinks('', '', 'District 1').embedUrl, '');
  assert.equal(planDetail.mapLinks('', '', '').mapUrl, '');
  assert.match(app, /data-share-plan=/);
  assert.match(app, /MeetUGoShareUrls\?\.publicShareUrl/);
  assert.match(page, /canonicalTarget\.origin === window\.location\.origin/);
  const shareUrls = read('app/share-urls.js');
  assert.match(shareUrls, /return new URL\(`\/\$\{prefix\}\/\$\{uuid\}`/);
});

test('camera QR scanning is allowed only for the site itself and geolocation remains disabled', () => {
  const config = JSON.parse(read('app/vercel.json'));
  const permissions = config.headers[0].headers.find((header) => header.key === 'Permissions-Policy')?.value || '';
  assert.match(permissions, /camera=\(self\)/);
  assert.match(permissions, /microphone=\(\)/);
  assert.match(permissions, /geolocation=\(\)/);
});
