-- Keep public activity details available while protecting registration/source URLs until sign-in.
-- Authenticated users retain their existing SELECT privileges; anonymous users receive only card fields.
revoke select on table public.plans from anon;
revoke select (source_url) on table public.plans from anon;
grant select (id, community_id, title, starts_at, location, description, status, created_by, created_at)
  on table public.plans to anon;

-- companion_plans already uses column-level SELECT grants, so remove only the URL column.
revoke select (source_url) on table public.companion_plans from anon;
