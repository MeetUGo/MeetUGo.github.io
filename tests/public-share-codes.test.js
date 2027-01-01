const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const read = (file) => fs.readFileSync(path.join(__dirname, '..', file), 'utf8');

test('public short codes are stable, constrained, unique, and separate from private bearer tokens', () => {
  const migration = read('supabase/migrations/20270101115455_short_public_share_codes.sql');
  assert.equal((migration.match(/gen_random_bytes\(8\)/g) || []).length, 2);
  assert.equal((migration.match(/left\([\s\S]*?\n\s*10\n\s*\)/g) || []).length, 2);
  assert.match(migration, /plans_share_code_format_check/);
  assert.match(migration, /companion_plans_share_code_format_check/);
  assert.match(migration, /create unique index plans_share_code_key/);
  assert.match(migration, /create unique index companion_plans_share_code_key/);
  assert.match(migration, /grant select \(share_code\) on public\.plans to anon, authenticated/);
  assert.match(migration, /grant select \(share_code\) on public\.companion_plans to anon, authenticated/);
  assert.doesNotMatch(migration, /alter table public\.activity_share_links|update public\.activity_share_links/i);
});

test('public share lookups use stored codes while enforcing public publication filters', () => {
  const backend = read('app/backend.js');
  const app = read('app/app.js');
  const share = read('app/share.js');
  assert.match(backend, /planFields = 'id,share_code,/);
  assert.match(backend, /companionPlanFields = 'id,share_code,/);
  assert.match(app, /shareCode: row\.share_code \|\| ''/);
  assert.match(app, /event\.shareCode/);
  assert.match(share, /query\.eq\('share_code', shareCode\)/);
  assert.match(share, /query\.eq\('status', 'published'\)/);
  assert.match(share, /\.eq\('visibility', 'public'\)/);
  assert.match(share, /\.eq\('community\.visibility', 'public'\)/);
});
