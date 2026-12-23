const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const planTimes = require('../app/plan-times.js');
const timeZones = require('../app/time-zones.js');

test('defaults an omitted end time to exactly two elapsed hours after the start', () => {
  assert.equal(planTimes.defaultEndAt('2027-01-02T02:00:00.000Z'), '2027-01-02T04:00:00.000Z');
  assert.equal(planTimes.defaultEndAt('invalid'), '');
  assert.equal(planTimes.isValidRange('2027-01-02T02:00:00.000Z', '2027-01-02T04:00:00.000Z'), true);
  assert.equal(planTimes.isDefaultDuration('2027-01-02T02:00:00.000Z', '2027-01-02T04:00:00.000Z'), true);
});

test('normalizes legacy plans and preserves an explicit valid end time', () => {
  assert.equal(
    planTimes.normalizeEndAt('2027-01-02T02:00:00.000Z', ''),
    '2027-01-02T04:00:00.000Z',
  );
  assert.equal(
    planTimes.normalizeEndAt('2027-01-02T02:00:00.000Z', '2027-01-02T05:30:00Z'),
    '2027-01-02T05:30:00.000Z',
  );
  assert.equal(
    planTimes.normalizeEndAt('2027-01-02T02:00:00.000Z', '2027-01-02T01:30:00.000Z'),
    '2027-01-02T04:00:00.000Z',
  );
  assert.equal(planTimes.normalizeEndAt('', '2027-01-02T04:00:00.000Z'), '');
  assert.equal(planTimes.isValidRange('2027-01-02T02:00:00.000Z', '2027-01-02T02:00:00.000Z'), false);
});

test('converts the default duration through the selected zone, including DST transitions', () => {
  assert.equal(
    planTimes.defaultEndLocalDateTime('2026-03-08T01:30', 'America/New_York', timeZones),
    '2026-03-08T04:30',
  );
  assert.equal(
    planTimes.defaultEndLocalDateTime('2026-11-01T00:30', 'America/New_York', timeZones),
    '2026-11-01T01:30',
  );
});

test('database migration backfills every plan store without broadening table privileges or RLS', () => {
  const migration = fs.readFileSync(path.join(__dirname, '../supabase/migrations/20261222090728_plan_end_times.sql'), 'utf8');
  for (const table of ['plans', 'companion_plans', 'personal_plans']) {
    assert.match(migration, new RegExp(`alter table public\\.${table} add column ends_at timestamptz`, 'i'));
    assert.match(migration, new RegExp(`update public\\.${table}[\\s\\S]+?where starts_at is not null and ends_at is null`, 'i'));
    assert.match(migration, new RegExp(`create trigger ${table}_default_end_at`, 'i'));
  }
  assert.match(migration, /new\.starts_at \+ interval '2 hours'/i);
  assert.match(migration, /grant insert \(ends_at\) on public\.plans to authenticated/i);
  assert.match(migration, /grant update \(ends_at\) on public\.plans to authenticated/i);
  assert.doesNotMatch(migration, /grant (?:select|insert|update) on public\.(?:plans|companion_plans) to/i);
  assert.doesNotMatch(migration, /create policy|drop policy|disable row level security/i);
});

test('public end times follow the existing column-level visibility grants', () => {
  const migration = fs.readFileSync(path.join(__dirname, '../supabase/migrations/20261222090904_public_plan_end_time_select.sql'), 'utf8');
  const planMigration = fs.readFileSync(path.join(__dirname, '../supabase/migrations/20261222090728_plan_end_times.sql'), 'utf8');
  assert.match(migration, /grant select \(ends_at\) on public\.plans to anon, authenticated/i);
  assert.match(planMigration, /grant select \(ends_at\) on public\.companion_plans to anon, authenticated/i);
  assert.doesNotMatch(migration, /grant select on public\.plans to/i);
  assert.doesNotMatch(migration, /create policy|drop policy|disable row level security/i);
});

test('start date and time is required in the form and every plan table', () => {
  const html = fs.readFileSync(path.join(__dirname, '../app/index.html'), 'utf8');
  const app = fs.readFileSync(path.join(__dirname, '../app/app.js'), 'utf8');
  const migration = fs.readFileSync(path.join(__dirname, '../supabase/migrations/20261223013058_require_plan_start_times.sql'), 'utf8');
  assert.match(html, /id="eventStart"[^>]*\brequired(?:\s|>)/i);
  assert.match(html, /for="eventStart"><span data-i18n="dateTimeLabel">Start date and time<\/span> <span>\*<\/span><\/label>/i);
  assert.match(app, /if \(!startsAtText\)[\s\S]+?eventStartRequired/);
  assert.doesNotMatch(app, /(?:^|[\s,])dateTimeLabel: '[^']*optional/i);
  for (const table of ['plans', 'companion_plans', 'personal_plans']) {
    assert.match(migration, new RegExp(`alter table public\\.${table} alter column starts_at set not null`, 'i'));
    assert.match(migration, new RegExp(`public\\.${table} where starts_at is null`, 'i'));
  }
  assert.match(migration, /resolve those rows before applying this migration/i);
});
