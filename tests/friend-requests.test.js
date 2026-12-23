const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const read = (file) => fs.readFileSync(path.join(__dirname, '..', file), 'utf8');

test('QR scans create pending friend requests and only the recipient can approve them', () => {
  const migration = read('supabase/migrations/20261223095903_friend_request_approval.sql');
  const connectFunction = migration.match(/create function public\.connect_friend_by_code\([\s\S]+?\n\$\$;/i)?.[0] || '';
  const reviewFunction = migration.match(/create or replace function public\.review_friend_request\([\s\S]+?\n\$\$;/i)?.[0] || '';

  assert.match(migration, /create table public\.friend_requests/i);
  assert.match(migration, /status text not null default 'pending' check \(status in \('pending', 'accepted', 'declined'\)\)/i);
  assert.match(migration, /unique \(user_low, user_high\)/i);
  assert.match(migration, /create policy friend_requests_read_participants[\s\S]+?auth\.uid\(\) in \(user_low, user_high\)/i);
  assert.match(migration, /revoke all on table public\.friend_requests from public, anon, authenticated/i);
  assert.match(migration, /grant select on public\.friend_requests to authenticated/i);
  assert.match(connectFunction, /insert into public\.friend_requests \(user_low, user_high, requested_by\)/i);
  assert.match(connectFunction, /'pending_outgoing'/);
  assert.match(connectFunction, /'pending_incoming'/);
  assert.match(connectFunction, /'already_friends'/);
  assert.doesNotMatch(connectFunction, /insert into public\.friendships/i);
  assert.match(reviewFunction, /auth\.uid\(\) = friend_request\.requested_by/i);
  assert.match(reviewFunction, /if p_decision = 'accept' then[\s\S]+?insert into public\.friendships/i);
  assert.match(reviewFunction, /set status = 'accepted', reviewed_at = now\(\)/i);
  assert.match(reviewFunction, /set status = 'declined', reviewed_at = now\(\)/i);
  assert.match(migration, /grant execute on function public\.review_friend_request\(uuid, text\) to authenticated/i);
});

test('guest sign-up claims now wait for the QR owner to approve the friendship', () => {
  const migration = read('supabase/migrations/20261223095903_friend_request_approval.sql');
  const claimFunction = migration.match(/create or replace function public\.claim_guest_friend_contacts\([\s\S]+?\n\$\$;/i)?.[0] || '';

  assert.match(claimFunction, /insert into public\.friend_requests \(user_low, user_high, requested_by\)/i);
  assert.match(claimFunction, /values \(least\(contact\.owner_user_id, auth\.uid\(\)\), greatest\(contact\.owner_user_id, auth\.uid\(\)\), auth\.uid\(\)\)/i);
  assert.match(claimFunction, /email_confirmed_at is not null/i);
  assert.doesNotMatch(claimFunction, /insert into public\.friendships/i);
  assert.match(claimFunction, /set status = 'claimed', claimed_by_user_id = auth\.uid\(\), email = null, email_normalized = null/i);
});

test('Friends hub shows incoming approval actions and outgoing pending requests in all supported languages', () => {
  const html = read('app/friends.html');
  const page = read('app/friends-page.js');
  const backend = read('app/backend.js');
  const connect = read('app/connect.js');
  const copy = read('app/social-copy.js');

  assert.match(html, /id="incomingFriendRequests"/);
  assert.match(html, /id="outgoingFriendRequests"/);
  assert.match(page, /data-friend-request-action/);
  assert.match(page, /backend\.reviewFriendRequest/);
  assert.match(backend, /rpc\('get_my_friend_requests'\)/);
  assert.match(backend, /rpc\('review_friend_request'/);
  assert.match(connect, /result\?\.request_status === 'already_friends'/);
  assert.match(connect, /result\?\.request_status === 'pending_incoming'/);
  for (const value of [
    'friendRequestsTitle:', 'incomingFriendRequestsTitle:', 'outgoingFriendRequestsTitle:',
    'approveFriendRequest:', 'declineFriendRequest:', 'friendRequestSent:', 'friendRequestReceived:',
  ]) {
    assert.equal(copy.match(new RegExp(value, 'g'))?.length, 3, `${value} should be translated in en, zh, and vi`);
  }
});
