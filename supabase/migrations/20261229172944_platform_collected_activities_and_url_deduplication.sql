-- Platform-collected activities have no individual publisher. Public activities with
-- the same normalized event URL resolve to one canonical listing; replaced rows are
-- retained with their original details and hidden in the duplicate status.

alter table public.plans
  add column duplicate_of_plan_id uuid references public.plans (id) on delete set null;

alter table public.plans drop constraint if exists plans_status_check;
alter table public.plans
  add constraint plans_status_check
  check (status in ('draft', 'published', 'archived', 'duplicate'));
alter table public.plans
  add constraint plans_duplicate_reference_check
  check (status = 'duplicate' or duplicate_of_plan_id is null);

alter table public.companion_plans
  alter column created_by drop not null,
  add column is_platform_collected boolean not null default false,
  add column duplicate_of_plan_id uuid references public.plans (id) on delete set null;

alter table public.companion_plans drop constraint if exists companion_plans_status_check;
alter table public.companion_plans
  add constraint companion_plans_status_check
  check (status in ('published', 'archived', 'duplicate'));
alter table public.companion_plans
  add constraint companion_plans_publisher_matches_source_check
  check (
    (is_platform_collected and created_by is null)
    or (not is_platform_collected and created_by is not null)
  ),
  add constraint companion_plans_duplicate_reference_check
  check (status = 'duplicate' or duplicate_of_plan_id is null);

create index plans_duplicate_of_plan_idx
  on public.plans (duplicate_of_plan_id) where duplicate_of_plan_id is not null;
create index companion_plans_duplicate_of_plan_idx
  on public.companion_plans (duplicate_of_plan_id) where duplicate_of_plan_id is not null;
create index plans_published_normalized_source_url_idx
  on public.plans (normalized_source_url)
  where status = 'published' and normalized_source_url is not null;

comment on column public.companion_plans.is_platform_collected is
  'True when an activity was collected by MeetUGo rather than published by a member.';
comment on column public.plans.duplicate_of_plan_id is
  'Canonical organizer activity that replaced this listing; retained duplicate rows are not deleted.';
comment on column public.companion_plans.duplicate_of_plan_id is
  'Canonical organizer activity that replaced this listing; retained duplicate rows are not deleted.';

-- Platform rows have no creator RSVP. Human-created companion activities keep the
-- existing creator-intent behavior.
create or replace function public.add_companion_plan_creator_rsvp()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.created_by is not null then
    insert into public.companion_rsvps (plan_id, user_id, intent, companion_visible)
    values (new.id, new.created_by, 'together', new.creator_companion_visible)
    on conflict (plan_id, user_id) do nothing;
  end if;
  return new;
end;
$$;

-- Only public activities participate in duplicate resolution. Private personal plans,
-- friends-only plans, member-only activities, and link-only activities never become
-- visible through URL matching.
create or replace function public.resolve_public_activity_url(target_normalized_url text)
returns table (event_type text, event_id uuid)
language sql
stable
security definer
set search_path = ''
as $$
  with candidates as (
    select
      'plan'::text as event_type,
      plan.id as event_id,
      1 as publisher_priority,
      plan.created_at
    from public.plans as plan
    join public.communities as community on community.id = plan.community_id
    where plan.normalized_source_url = target_normalized_url
      and plan.status = 'published'
      and plan.visibility = 'public'
      and community.status = 'active'
      and community.visibility = 'public'

    union all

    select
      'companion'::text as event_type,
      companion.id as event_id,
      case when companion.is_platform_collected then 3 else 2 end as publisher_priority,
      companion.created_at
    from public.companion_plans as companion
    where companion.normalized_source_url = target_normalized_url
      and companion.status = 'published'
  )
  select candidate.event_type, candidate.event_id
  from candidates as candidate
  order by candidate.publisher_priority, candidate.created_at, candidate.event_id
  limit 1;
$$;

revoke all on function public.resolve_public_activity_url(text) from public, anon, authenticated;

-- A normal member's companion submission is serialized by normalized URL. If a
-- public activity already exists, return its locator without creating another row.
create or replace function public.create_companion_activity(
  p_title text,
  p_starts_at timestamptz,
  p_ends_at timestamptz,
  p_time_zone text,
  p_location text,
  p_latitude double precision,
  p_longitude double precision,
  p_description text,
  p_source_url text,
  p_creator_companion_visible boolean
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  selected_normalized_url text;
  resolved_type text;
  resolved_id uuid;
  inserted_id uuid;
begin
  if auth.uid() is null then
    raise exception 'Authentication required' using errcode = '42501';
  end if;

  selected_normalized_url := public.normalize_event_url(p_source_url);
  if p_source_url is not null and selected_normalized_url is null then
    raise exception 'Invalid event URL' using errcode = '22023';
  end if;

  if selected_normalized_url is not null then
    perform pg_catalog.pg_advisory_xact_lock(
      pg_catalog.hashtextextended(selected_normalized_url, 0)
    );
    select resolved.event_type, resolved.event_id
      into resolved_type, resolved_id
    from public.resolve_public_activity_url(selected_normalized_url) as resolved;
    if resolved_id is not null then
      return pg_catalog.jsonb_build_object(
        'outcome', 'existing', 'event_type', resolved_type, 'event_id', resolved_id
      );
    end if;
  end if;

  insert into public.companion_plans (
    created_by, title, starts_at, ends_at, time_zone, location, latitude, longitude,
    description, source_url, creator_companion_visible, is_platform_collected, status
  ) values (
    auth.uid(), p_title, p_starts_at, p_ends_at, p_time_zone, p_location,
    p_latitude, p_longitude, p_description, p_source_url,
    coalesce(p_creator_companion_visible, false), false, 'published'
  )
  returning id into inserted_id;

  return pg_catalog.jsonb_build_object(
    'outcome', 'created', 'event_type', 'companion', 'event_id', inserted_id
  );
end;
$$;

-- Companion event edits keep the same URL guard. The current member may update their
-- own row, but a duplicate edit returns the existing public activity instead.
create or replace function public.update_companion_activity(
  target_plan_id uuid,
  p_title text,
  p_starts_at timestamptz,
  p_ends_at timestamptz,
  p_time_zone text,
  p_location text,
  p_latitude double precision,
  p_longitude double precision,
  p_description text,
  p_source_url text
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  initial_normalized_url text;
  current_normalized_url text;
  requested_normalized_url text;
  selected_creator uuid;
  selected_is_platform boolean;
  selected_status text;
  lock_url text;
  resolved_type text;
  resolved_id uuid;
begin
  if auth.uid() is null then
    raise exception 'Authentication required' using errcode = '42501';
  end if;

  requested_normalized_url := public.normalize_event_url(p_source_url);
  if p_source_url is not null and requested_normalized_url is null then
    raise exception 'Invalid event URL' using errcode = '22023';
  end if;

  select companion.normalized_source_url, companion.created_by, companion.is_platform_collected
    into initial_normalized_url, selected_creator, selected_is_platform
  from public.companion_plans as companion
  where companion.id = target_plan_id;
  if not found
    or selected_is_platform
    or (selected_creator <> auth.uid() and not public.is_admin()) then
    raise exception 'Companion activity edit permission required' using errcode = '42501';
  end if;

  for lock_url in
    select distinct urls.value
    from pg_catalog.unnest(array[initial_normalized_url, requested_normalized_url]) as urls(value)
    where urls.value is not null
    order by urls.value
  loop
    perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended(lock_url, 0));
  end loop;

  select companion.normalized_source_url, companion.created_by,
         companion.is_platform_collected, companion.status
    into current_normalized_url, selected_creator, selected_is_platform, selected_status
  from public.companion_plans as companion
  where companion.id = target_plan_id
  for update;
  if not found
    or selected_is_platform
    or (selected_creator <> auth.uid() and not public.is_admin())
    or selected_status <> 'published' then
    raise exception 'Companion activity edit permission required' using errcode = '42501';
  end if;

  if current_normalized_url is not null
    and current_normalized_url is distinct from initial_normalized_url
    and current_normalized_url is distinct from requested_normalized_url then
    perform pg_catalog.pg_advisory_xact_lock(
      pg_catalog.hashtextextended(current_normalized_url, 0)
    );
  end if;

  if requested_normalized_url is not null then
    select resolved.event_type, resolved.event_id
      into resolved_type, resolved_id
    from public.resolve_public_activity_url(requested_normalized_url) as resolved;
    if resolved_id is not null
      and not (resolved_type = 'companion' and resolved_id = target_plan_id) then
      return pg_catalog.jsonb_build_object(
        'outcome', 'existing', 'event_type', resolved_type, 'event_id', resolved_id
      );
    end if;
  end if;

  update public.companion_plans as companion
  set title = p_title,
      starts_at = p_starts_at,
      ends_at = p_ends_at,
      time_zone = p_time_zone,
      location = p_location,
      latitude = p_latitude,
      longitude = p_longitude,
      description = p_description,
      source_url = p_source_url
  where companion.id = target_plan_id;

  return pg_catalog.jsonb_build_object(
    'outcome', 'updated', 'event_type', 'companion', 'event_id', target_plan_id
  );
end;
$$;

-- A future collector calls this with the server-only Supabase service role. It never
-- creates a platform row when an existing public activity already owns the URL.
create or replace function public.ingest_platform_activity(
  p_title text,
  p_starts_at timestamptz,
  p_ends_at timestamptz,
  p_time_zone text,
  p_location text,
  p_latitude double precision,
  p_longitude double precision,
  p_description text,
  p_source_url text
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  selected_normalized_url text;
  resolved_type text;
  resolved_id uuid;
  inserted_id uuid;
begin
  if auth.role() is distinct from 'service_role' then
    raise exception 'Platform activity ingestion requires the service role' using errcode = '42501';
  end if;

  selected_normalized_url := public.normalize_event_url(p_source_url);
  if p_source_url is not null and selected_normalized_url is null then
    raise exception 'Invalid event URL' using errcode = '22023';
  end if;

  if selected_normalized_url is not null then
    perform pg_catalog.pg_advisory_xact_lock(
      pg_catalog.hashtextextended(selected_normalized_url, 0)
    );
    select resolved.event_type, resolved.event_id
      into resolved_type, resolved_id
    from public.resolve_public_activity_url(selected_normalized_url) as resolved;
    if resolved_id is not null then
      return pg_catalog.jsonb_build_object(
        'outcome', 'existing', 'event_type', resolved_type, 'event_id', resolved_id
      );
    end if;
  end if;

  insert into public.companion_plans (
    created_by, title, starts_at, ends_at, time_zone, location, latitude, longitude,
    description, source_url, creator_companion_visible, is_platform_collected, status
  ) values (
    null, p_title, p_starts_at, p_ends_at, p_time_zone, p_location,
    p_latitude, p_longitude, p_description, p_source_url, false, true, 'published'
  )
  returning id into inserted_id;

  return pg_catalog.jsonb_build_object(
    'outcome', 'created', 'event_type', 'companion', 'event_id', inserted_id
  );
end;
$$;

-- Organizer publication is authoritative for a public normalized URL. Older public
-- plans and member activities are not deleted: they become hidden duplicate rows.
drop function public.set_activity_publication_status(uuid, text);
create function public.set_activity_publication_status(target_plan_id uuid, requested_status text)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  initial_normalized_url text;
  selected_community_id uuid;
  selected_starts_at timestamptz;
  selected_normalized_url text;
  selected_visibility text;
  selected_community_visibility text;
  selected_community_status text;
  selected_status text;
  changed_rows integer := 0;
  duplicates_merged integer := 0;
  duplicates_restored integer := 0;
begin
  if auth.uid() is null then
    raise exception 'Authentication required' using errcode = '42501';
  end if;
  if requested_status is null or requested_status not in ('draft', 'published', 'archived') then
    raise exception 'Invalid activity status' using errcode = '22023';
  end if;

  select plan.normalized_source_url into initial_normalized_url
  from public.plans as plan
  where plan.id = target_plan_id;
  if not found then
    raise exception 'Activity not found' using errcode = 'P0002';
  end if;
  if initial_normalized_url is not null then
    perform pg_catalog.pg_advisory_xact_lock(
      pg_catalog.hashtextextended(initial_normalized_url, 0)
    );
  end if;

  select plan.community_id, plan.starts_at, plan.normalized_source_url,
         plan.visibility, plan.status, community.visibility, community.status
    into selected_community_id, selected_starts_at, selected_normalized_url,
         selected_visibility, selected_status, selected_community_visibility, selected_community_status
  from public.plans as plan
  join public.communities as community on community.id = plan.community_id
  where plan.id = target_plan_id
  for update of plan;
  if not found
    or not public.can_manage_activity_permission(target_plan_id, selected_community_id, 'edit_activity') then
    raise exception 'Activity edit permission required' using errcode = '42501';
  end if;
  if selected_status = 'duplicate' then
    raise exception 'A duplicate activity cannot be published again' using errcode = '23514';
  end if;
  if requested_status = 'published' and (
    selected_starts_at is null
    or selected_community_status <> 'active'
  ) then
    raise exception 'An activity can be published only in an active community with a start time' using errcode = '23514';
  end if;

  if selected_normalized_url is not null
    and selected_normalized_url is distinct from initial_normalized_url then
    perform pg_catalog.pg_advisory_xact_lock(
      pg_catalog.hashtextextended(selected_normalized_url, 0)
    );
  end if;

  if requested_status = 'published' then
    -- If this organizer changed the URL or made the activity non-public, release
    -- stale duplicates from its previous public listing before promoting it.
    update public.companion_plans as prior
    set status = 'published', duplicate_of_plan_id = null
    where prior.status = 'duplicate'
      and prior.duplicate_of_plan_id = target_plan_id
      and (
        selected_visibility <> 'public'
        or selected_community_visibility <> 'public'
        or selected_community_status <> 'active'
        or prior.normalized_source_url is distinct from selected_normalized_url
      );
    get diagnostics changed_rows = row_count;
    duplicates_restored := duplicates_restored + changed_rows;

    update public.plans as prior
    set status = case when exists (
          select 1 from public.communities as prior_community
          where prior_community.id = prior.community_id
            and prior_community.status = 'active'
            and prior_community.visibility = 'public'
            and prior.visibility = 'public'
        ) then 'published' else 'archived' end,
        duplicate_of_plan_id = null
    where prior.status = 'duplicate'
      and prior.duplicate_of_plan_id = target_plan_id
      and (
        selected_visibility <> 'public'
        or selected_community_visibility <> 'public'
        or selected_community_status <> 'active'
        or prior.normalized_source_url is distinct from selected_normalized_url
      );
    get diagnostics changed_rows = row_count;
    duplicates_restored := duplicates_restored + changed_rows;

    update public.plans set status = 'published' where id = target_plan_id;

    if selected_normalized_url is not null
      and selected_visibility = 'public'
      and selected_community_visibility = 'public'
      and selected_community_status = 'active' then
      update public.plans as prior
      set status = 'duplicate', duplicate_of_plan_id = target_plan_id
      where prior.id <> target_plan_id
        and prior.normalized_source_url = selected_normalized_url
        and (
          (prior.status = 'duplicate' and prior.duplicate_of_plan_id is distinct from target_plan_id)
          or (
            prior.status = 'published'
            and prior.visibility = 'public'
            and exists (
              select 1 from public.communities as prior_community
              where prior_community.id = prior.community_id
                and prior_community.status = 'active'
                and prior_community.visibility = 'public'
            )
          )
        );
      get diagnostics changed_rows = row_count;
      duplicates_merged := duplicates_merged + changed_rows;

      update public.companion_plans as prior
      set status = 'duplicate', duplicate_of_plan_id = target_plan_id
      where prior.normalized_source_url = selected_normalized_url
        and (
          (prior.status = 'duplicate' and prior.duplicate_of_plan_id is distinct from target_plan_id)
          or prior.status = 'published'
        );
      get diagnostics changed_rows = row_count;
      duplicates_merged := duplicates_merged + changed_rows;
    end if;
  else
    update public.companion_plans as prior
    set status = 'published', duplicate_of_plan_id = null
    where prior.status = 'duplicate'
      and prior.duplicate_of_plan_id = target_plan_id;
    get diagnostics changed_rows = row_count;
    duplicates_restored := duplicates_restored + changed_rows;

    update public.plans as prior
    set status = case when exists (
          select 1 from public.communities as prior_community
          where prior_community.id = prior.community_id
            and prior_community.status = 'active'
            and prior_community.visibility = 'public'
            and prior.visibility = 'public'
        ) then 'published' else 'archived' end,
        duplicate_of_plan_id = null
    where prior.status = 'duplicate'
      and prior.duplicate_of_plan_id = target_plan_id;
    get diagnostics changed_rows = row_count;
    duplicates_restored := duplicates_restored + changed_rows;

    update public.plans set status = requested_status where id = target_plan_id;
  end if;

  return pg_catalog.jsonb_build_object(
    'outcome', case when requested_status = 'published' then 'published' else 'updated' end,
    'event_type', 'plan',
    'event_id', target_plan_id,
    'duplicates_merged', duplicates_merged,
    'duplicates_restored', duplicates_restored
  );
end;
$$;

-- User-created rows must use the URL-aware RPC; platform rows are written by the
-- service-only ingestion function and cannot acquire a member as a fake publisher.
drop policy if exists companion_plans_create_self on public.companion_plans;
create policy companion_plans_create_self
  on public.companion_plans for insert to authenticated
  with check (
    created_by = auth.uid()
    and is_platform_collected = false
    and status = 'published'
  );

drop policy if exists companion_plans_update_self_or_admin on public.companion_plans;
create policy companion_plans_update_self_or_admin
  on public.companion_plans for update to authenticated
  using (created_by = auth.uid() or public.is_admin())
  with check (
    (created_by = auth.uid() and is_platform_collected = false)
    or public.is_admin()
  );

grant select (is_platform_collected) on public.companion_plans to anon, authenticated;

-- Retain direct updates for non-URL content, but do not let a client bypass URL
-- duplicate checks or change platform/duplicate identity fields.
revoke insert on public.companion_plans from authenticated;
revoke insert (created_by, title, starts_at, location, description, source_url, creator_companion_visible)
  on public.companion_plans from authenticated;
revoke insert (time_zone, ends_at, latitude, longitude)
  on public.companion_plans from authenticated;
revoke update (source_url, status) on public.companion_plans from authenticated;

revoke all on function public.create_companion_activity(text, timestamptz, timestamptz, text, text, double precision, double precision, text, text, boolean)
  from public, anon, authenticated;
revoke all on function public.update_companion_activity(uuid, text, timestamptz, timestamptz, text, text, double precision, double precision, text, text)
  from public, anon, authenticated;
revoke all on function public.ingest_platform_activity(text, timestamptz, timestamptz, text, text, double precision, double precision, text, text)
  from public, anon, authenticated;
revoke all on function public.set_activity_publication_status(uuid, text)
  from public, anon, authenticated;
grant execute on function public.create_companion_activity(text, timestamptz, timestamptz, text, text, double precision, double precision, text, text, boolean)
  to authenticated;
grant execute on function public.update_companion_activity(uuid, text, timestamptz, timestamptz, text, text, double precision, double precision, text, text)
  to authenticated;
grant execute on function public.ingest_platform_activity(text, timestamptz, timestamptz, text, text, double precision, double precision, text, text)
  to service_role;
grant execute on function public.set_activity_publication_status(uuid, text)
  to authenticated;

notify pgrst, 'reload schema';
