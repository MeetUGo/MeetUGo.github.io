const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const read = (file) => fs.readFileSync(path.join(__dirname, '..', file), 'utf8');
const migration = read('supabase/migrations/20261229172944_platform_collected_activities_and_url_deduplication.sql');
const app = read('app/app.js');
const backend = read('app/backend.js');
const share = read('app/share.js');
const socialCopy = read('app/social-copy.js');

function functionBody(name) {
  return migration.match(new RegExp(`create (?:or replace )?function public\\.${name}\\([\\s\\S]+?\\n\\$\\$;`, 'i'))?.[0] || '';
}

test('platform-collected activities are publisherless and explicitly labeled', () => {
  assert.match(migration, /alter column created_by drop not null/);
  assert.match(migration, /add column is_platform_collected boolean not null default false/);
  assert.match(migration, /is_platform_collected and created_by is null/);
  assert.match(migration, /not is_platform_collected and created_by is not null/);
  assert.match(migration, /add_companion_plan_creator_rsvp\(\)[\s\S]+?if new\.created_by is not null then/);
  assert.match(migration, /auth\.role\(\) is distinct from 'service_role'/);
  assert.match(migration, /grant execute on function public\.ingest_platform_activity[\s\S]+?to service_role/);
  assert.match(backend, /is_platform_collected,created_at/);
  assert.match(app, /platformCollected: row\.is_platform_collected === true/);
  assert.match(app, /companionActivityLabel = event\.platformCollected \? t\('platformCollectedTag'\)/);
  assert.match(share, /row\.is_platform_collected === true/);
  assert.match(share, /is_platform_collected'\)/);
  for (const fileCopy of [app, socialCopy]) {
    assert.equal((fileCopy.match(/platformCollectedTag:/g) || []).length, 3, 'label has English, Traditional Chinese, and Vietnamese copy');
  }
});

test('URL matching only resolves public activities, never private personal or friends plans', () => {
  const resolver = functionBody('resolve_public_activity_url');
  assert.ok(resolver, 'public URL resolver exists');
  assert.match(resolver, /plan\.status = 'published'/);
  assert.match(resolver, /plan\.visibility = 'public'/);
  assert.match(resolver, /community\.status = 'active'/);
  assert.match(resolver, /community\.visibility = 'public'/);
  assert.match(resolver, /companion\.status = 'published'/);
  assert.doesNotMatch(resolver, /personal_plans|friend_plans|visibility = 'link'|visibility = 'members'/);
  assert.match(functionBody('create_companion_activity'), /pg_advisory_xact_lock/);
  assert.match(functionBody('create_companion_activity'), /resolve_public_activity_url/);
  assert.match(functionBody('create_companion_activity'), /'outcome', 'existing'/);
  assert.match(functionBody('create_companion_activity'), /'outcome', 'created'/);
});

test('organizer publication retains old rows as hidden duplicates and can restore them on unpublish', () => {
  const publication = functionBody('set_activity_publication_status');
  assert.ok(publication, 'publication RPC exists');
  assert.match(publication, /pg_advisory_xact_lock/);
  assert.match(publication, /set status = 'duplicate', duplicate_of_plan_id = target_plan_id/);
  assert.match(publication, /update public\.companion_plans as prior[\s\S]+?status = 'duplicate'/);
  assert.match(publication, /status = 'published', duplicate_of_plan_id = null/);
  assert.match(publication, /status = case when exists/);
  assert.match(publication, /'duplicates_merged', duplicates_merged/);
  assert.match(publication, /'duplicates_restored', duplicates_restored/);
  assert.doesNotMatch(migration, /delete from public\.(?:plans|companion_plans)/i);
  assert.match(app, /const publication = await backend\.setActivityPublicationStatus\(createdActivityId, 'published'\)/);
  assert.match(app, /duplicatesMerged > 0 \? 'activityDuplicateReplacedToast'/);
});

test('existing URL submissions navigate to the existing activity without creating a companion publication', () => {
  assert.match(backend, /rpc\('create_companion_activity'/);
  assert.match(backend, /rpc\('update_companion_activity'/);
  assert.doesNotMatch(backend, /from\('companion_plans'\)\.insert/);
  assert.match(app, /creationResult\.outcome === 'existing'\) resolvedExistingActivity = creationResult/);
  assert.match(app, /updateResult\.outcome === 'existing'/);
  const existingHandler = app.match(/if \(resolvedExistingActivity\) \{[\s\S]+?\n      \}/)?.[0] || '';
  assert.match(existingHandler, /openResolvedActivity\(resolvedExistingActivity\)/);
  assert.match(existingHandler, /existingActivityFoundToast/);
  assert.match(app, /planListMode = 'discover'/);
  assert.match(app, /switchView\('plans'\)/);
  assert.match(app, /item\.companionActivity === true/);
  assert.match(app, /data-intent="together"/);
});
