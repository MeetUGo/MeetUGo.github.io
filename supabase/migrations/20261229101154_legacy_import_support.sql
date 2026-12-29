-- Private, auditable support for the one-time legacy JSON import.
-- No legacy rows or credentials are inserted by this schema migration.

ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS legacy_profile_data jsonb NOT NULL DEFAULT '{}'::jsonb;

COMMENT ON COLUMN public.profiles.legacy_profile_data IS
  'Owner-visible supplemental fields retained from the legacy profile export; excludes passwords, reset keys, and legacy admin flags.';

CREATE SCHEMA IF NOT EXISTS private;

REVOKE ALL ON SCHEMA private FROM PUBLIC;
REVOKE ALL ON SCHEMA private FROM anon, authenticated;
GRANT USAGE ON SCHEMA private TO service_role;

CREATE TABLE IF NOT EXISTS private.legacy_migration_runs (
  migration_key text PRIMARY KEY,
  source_name text NOT NULL,
  status text NOT NULL CHECK (status IN ('running', 'completed')),
  started_at timestamptz NOT NULL DEFAULT now(),
  completed_at timestamptz,
  counts jsonb NOT NULL DEFAULT '{}'::jsonb
);

CREATE TABLE IF NOT EXISTS private.legacy_archive_records (
  id uuid PRIMARY KEY,
  source_collection text NOT NULL,
  legacy_id text NOT NULL,
  payload jsonb NOT NULL,
  archived_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (source_collection, legacy_id)
);

CREATE TABLE IF NOT EXISTS private.legacy_migration_id_map (
  source_collection text NOT NULL,
  legacy_id text NOT NULL,
  target_table text NOT NULL,
  target_id uuid,
  target_key jsonb,
  archive_record_id uuid REFERENCES private.legacy_archive_records(id) ON DELETE RESTRICT,
  created_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (source_collection, legacy_id),
  CHECK (target_id IS NOT NULL OR target_key IS NOT NULL)
);

ALTER TABLE private.legacy_migration_runs ENABLE ROW LEVEL SECURITY;
ALTER TABLE private.legacy_archive_records ENABLE ROW LEVEL SECURITY;
ALTER TABLE private.legacy_migration_id_map ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON ALL TABLES IN SCHEMA private FROM PUBLIC, anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA private TO service_role;
ALTER DEFAULT PRIVILEGES IN SCHEMA private
  REVOKE ALL ON TABLES FROM PUBLIC, anon, authenticated;
