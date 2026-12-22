-- Preserve each plan's intended IANA time zone alongside its absolute start instant.
-- Existing rows cannot reveal which wall-clock zone their creator used, so the
-- explicit, stable legacy fallback is UTC (new UI submissions always send a zone).

create or replace function public.is_valid_iana_time_zone(zone_name text)
returns boolean
language sql
immutable
strict
set search_path = ''
as $$
  select zone_name = 'UTC'
    or (
      zone_name ~ '^[A-Za-z0-9_+.-]+(/[A-Za-z0-9_+.-]+)+$'
      and exists (
        select 1
        from pg_catalog.pg_timezone_names as known_zone
        where known_zone.name = zone_name
      )
    );
$$;

revoke all on function public.is_valid_iana_time_zone(text) from public, anon, authenticated;
grant execute on function public.is_valid_iana_time_zone(text) to authenticated;

alter table public.plans
  add column time_zone text not null default 'UTC'
  check (char_length(time_zone) <= 80 and public.is_valid_iana_time_zone(time_zone));
alter table public.personal_plans
  add column time_zone text not null default 'UTC'
  check (char_length(time_zone) <= 80 and public.is_valid_iana_time_zone(time_zone));
alter table public.companion_plans
  add column time_zone text not null default 'UTC'
  check (char_length(time_zone) <= 80 and public.is_valid_iana_time_zone(time_zone));

-- Keep column-level access aligned with the existing public-card and mutation grants.
grant select (time_zone) on public.plans to anon, authenticated;
grant insert (time_zone) on public.plans to authenticated;
grant update (time_zone) on public.plans to authenticated;

grant select (time_zone) on public.companion_plans to anon, authenticated;
grant insert (time_zone) on public.companion_plans to authenticated;
grant update (time_zone) on public.companion_plans to authenticated;

-- Add the original participant plan's zone to the opt-in detail RPC. Drop/recreate
-- because PostgreSQL does not allow CREATE OR REPLACE to change an OUT row shape.
drop function public.get_public_event_companions(uuid[], uuid[]);

create function public.get_public_event_companions(
  requested_plan_ids uuid[],
  requested_companion_plan_ids uuid[]
)
returns table (
  event_type text,
  event_id uuid,
  display_name text,
  avatar_url text,
  intent text,
  plan_title text,
  plan_starts_at timestamptz,
  plan_location text,
  plan_description text,
  plan_time_zone text
)
language sql
stable
security definer
set search_path = ''
as $$
  with requested_events as (
    select
      'plan'::text as event_type,
      p.id as event_id,
      case when p.normalized_source_url is null then 'plan:' || p.id::text else 'url:' || p.normalized_source_url end as activity_key
    from public.plans as p
    join public.communities as c on c.id = p.community_id
    where p.id = any(coalesce(requested_plan_ids, array[]::uuid[]))
      and p.status = 'published'
      and c.status = 'active'
      and c.visibility = 'public'
      and (p.starts_at is null or p.starts_at >= now())

    union all

    select
      'companion'::text as event_type,
      cp.id as event_id,
      case when cp.normalized_source_url is null then 'companion:' || cp.id::text else 'url:' || cp.normalized_source_url end as activity_key
    from public.companion_plans as cp
    where cp.id = any(coalesce(requested_companion_plan_ids, array[]::uuid[]))
      and cp.status = 'published'
      and (cp.starts_at is null or cp.starts_at >= now())
  ), eligible_events as (
    select target.event_type, target.event_id, target.activity_key
    from requested_events as target
    where auth.uid() is not null
      and exists (
        select 1
        from public.event_intention_sources() as own_interest
        where own_interest.activity_key = target.activity_key
          and own_interest.user_id = auth.uid()
      )
  ), visible_ranked as (
    select
      target.event_type,
      target.event_id,
      source.user_id,
      source.intent,
      source.detail_priority,
      source.source_updated_at,
      source.source_id,
      source.plan_title,
      source.plan_starts_at,
      source.plan_location,
      source.plan_description,
      case source.detail_priority
        when 1 then (select personal.time_zone from public.personal_plans as personal where personal.id = source.source_id)
        when 2 then (select companion.time_zone from public.companion_plans as companion where companion.id = source.source_id)
        when 3 then (select community.time_zone from public.plans as community where community.id = source.source_id)
      end as plan_time_zone,
      row_number() over (
        partition by target.event_type, target.event_id, source.user_id
        order by source.detail_priority asc, source.source_updated_at desc, source.source_id
      ) as participant_rank
    from eligible_events as target
    join public.event_intention_sources() as source
      on source.activity_key = target.activity_key
    join public.profiles as profile on profile.id = source.user_id
    where source.companion_visible
      and source.user_id <> auth.uid()
  )
  select
    visible.event_type,
    visible.event_id,
    profile.display_name,
    profile.avatar_url,
    visible.intent,
    visible.plan_title,
    visible.plan_starts_at,
    visible.plan_location,
    visible.plan_description,
    visible.plan_time_zone
  from visible_ranked as visible
  join public.profiles as profile on profile.id = visible.user_id
  where visible.participant_rank = 1
  order by visible.event_type, visible.event_id, profile.display_name;
$$;

revoke all on function public.get_public_event_companions(uuid[], uuid[]) from public, anon, authenticated;
grant execute on function public.get_public_event_companions(uuid[], uuid[]) to authenticated;
