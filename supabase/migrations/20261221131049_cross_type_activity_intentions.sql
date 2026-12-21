-- Cross-type activity matching with aggregate-only public counts and participant-only details.
-- URLs are normalized before matching. Private personal-plan data is included in counts,
-- but it is never used to create a public event/listing by itself.

create or replace function public.normalize_event_url(raw_url text)
returns text
language plpgsql
immutable
set search_path = ''
as $$
declare
  cleaned text := btrim(raw_url);
  parts text[];
  original_scheme text;
  authority text;
  path_part text;
  raw_query text;
  query_part text;
  query_key text;
  query_parts text[] := array[]::text[];
  normalized_query text;
begin
  if cleaned is null or char_length(cleaned) > 2000 or cleaned !~* '^https?://' then
    return null;
  end if;

  parts := regexp_match(cleaned, '^(https?)://([^/?#]+)([^?#]*)(?:[?]([^#]*))?(?:#.*)?$', 'i');
  if parts is null then
    return null;
  end if;

  original_scheme := lower(parts[1]);
  authority := lower(parts[2]);
  if authority = '' or position('@' in authority) > 0 or authority ~ '[[:space:]]' then
    return null;
  end if;
  authority := regexp_replace(authority, '^www[.]', '');
  -- Drop only the source scheme's default port; retain non-default service ports.
  if original_scheme = 'http' then
    authority := regexp_replace(authority, ':80$', '');
  else
    authority := regexp_replace(authority, ':443$', '');
  end if;

  path_part := coalesce(nullif(parts[3], ''), '/');
  if path_part <> '/' then
    path_part := regexp_replace(path_part, '/+$', '');
    if path_part = '' then
      path_part := '/';
    end if;
  end if;

  raw_query := coalesce(parts[4], '');
  if raw_query <> '' then
    foreach query_part in array string_to_array(raw_query, '&') loop
      if query_part = '' then
        continue;
      end if;
      query_key := lower(split_part(query_part, '=', 1));
      if left(query_key, 4) = 'utm_'
        or query_key = any(array['fbclid', 'gclid', 'dclid', 'msclkid', 'igshid', 'mc_cid', 'mc_eid', 'ref_src', '_ga', '_gl']) then
        continue;
      end if;
      query_parts := array_append(query_parts, query_part);
    end loop;

    select string_agg(pair, '&' order by pair collate "C")
      into normalized_query
      from unnest(query_parts) as query_pairs(pair);
  end if;

  return 'https://' || authority || path_part
    || case when normalized_query is null then '' else '?' || normalized_query end;
end;
$$;

revoke all on function public.normalize_event_url(text) from public, anon, authenticated;
grant execute on function public.normalize_event_url(text) to anon, authenticated;

alter table public.plans
  add column normalized_source_url text generated always as (public.normalize_event_url(source_url)) stored;
alter table public.personal_plans
  add column normalized_source_url text generated always as (public.normalize_event_url(source_url)) stored;
alter table public.rsvps
  add column companion_visible boolean not null default false;
alter table public.personal_plans
  add column companion_visible boolean not null default false;

-- Legacy rows and clients that omit the new field stay private. The current UI
-- sends true for its visible-by-default checkbox, so new UI-created entries opt in.

create index plans_normalized_source_url_idx
  on public.plans (normalized_source_url) where normalized_source_url is not null;
create index personal_plans_normalized_source_url_idx
  on public.personal_plans (normalized_source_url) where normalized_source_url is not null;

create table public.companion_plans (
  id uuid primary key default gen_random_uuid(),
  created_by uuid not null references auth.users (id) on delete cascade,
  title text not null check (char_length(btrim(title)) between 1 and 90),
  starts_at timestamptz,
  location text not null default '' check (char_length(location) <= 120),
  description text not null default '' check (char_length(description) <= 500),
  source_url text check (source_url is null or (char_length(source_url) <= 2000 and source_url ~* '^https?://')),
  normalized_source_url text generated always as (public.normalize_event_url(source_url)) stored,
  creator_companion_visible boolean not null default false,
  status text not null default 'published' check (status in ('published', 'archived')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index companion_plans_status_date_idx
  on public.companion_plans (status, starts_at);
create index companion_plans_normalized_source_url_idx
  on public.companion_plans (normalized_source_url) where normalized_source_url is not null;

create table public.companion_rsvps (
  id uuid primary key default gen_random_uuid(),
  plan_id uuid not null references public.companion_plans (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  intent text not null check (intent in ('going', 'together')),
  companion_visible boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (plan_id, user_id)
);

create index companion_rsvps_plan_intent_idx
  on public.companion_rsvps (plan_id, intent);
create index companion_rsvps_user_idx
  on public.companion_rsvps (user_id, plan_id);

create trigger companion_plans_touch_updated_at
before update on public.companion_plans
for each row execute function public.touch_updated_at();
create trigger companion_rsvps_touch_updated_at
before update on public.companion_rsvps
for each row execute function public.touch_updated_at();

create or replace function public.add_companion_plan_creator_rsvp()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.companion_rsvps (plan_id, user_id, intent, companion_visible)
  values (new.id, new.created_by, 'together', new.creator_companion_visible)
  on conflict (plan_id, user_id) do nothing;
  return new;
end;
$$;

create trigger add_companion_plan_creator_rsvp
  after insert on public.companion_plans
  for each row execute function public.add_companion_plan_creator_rsvp();

alter table public.companion_plans enable row level security;
alter table public.companion_rsvps enable row level security;

create policy companion_plans_read_published
  on public.companion_plans for select to anon, authenticated
  using (status = 'published');
create policy companion_plans_create_self
  on public.companion_plans for insert to authenticated
  with check (created_by = auth.uid() and status = 'published');
create policy companion_plans_update_self_or_admin
  on public.companion_plans for update to authenticated
  using (created_by = auth.uid() or public.is_admin())
  with check (created_by = auth.uid() or public.is_admin());
create policy companion_plans_delete_self_or_admin
  on public.companion_plans for delete to authenticated
  using (created_by = auth.uid() or public.is_admin());

create policy companion_rsvps_read_self
  on public.companion_rsvps for select to authenticated
  using (user_id = auth.uid());
create policy companion_rsvps_create_self_for_published_plan
  on public.companion_rsvps for insert to authenticated
  with check (
    user_id = auth.uid()
    and exists (
      select 1 from public.companion_plans as cp
      where cp.id = plan_id and cp.status = 'published'
    )
  );
create policy companion_rsvps_update_self
  on public.companion_rsvps for update to authenticated
  using (user_id = auth.uid())
  with check (user_id = auth.uid());
create policy companion_rsvps_delete_self
  on public.companion_rsvps for delete to authenticated
  using (user_id = auth.uid());

-- Individual RSVP data is now visible only to its owner. The aggregate-count and
-- companion-detail RPCs below enforce the two intentionally different sharing rules.
drop policy if exists rsvps_read_self_or_community_manager on public.rsvps;
create policy rsvps_read_self
  on public.rsvps for select to authenticated
  using (user_id = auth.uid());

grant insert (plan_id, user_id, intent, companion_visible)
  on public.rsvps to authenticated;
grant update (intent, companion_visible)
  on public.rsvps to authenticated;

revoke all on table public.companion_plans, public.companion_rsvps from anon, authenticated;
grant select (id, title, starts_at, location, description, source_url, status, created_at, updated_at)
  on public.companion_plans to anon, authenticated;
grant insert (created_by, title, starts_at, location, description, source_url, creator_companion_visible)
  on public.companion_plans to authenticated;
grant update (title, starts_at, location, description, source_url, status)
  on public.companion_plans to authenticated;
grant delete on public.companion_plans to authenticated;
grant select (id, plan_id, user_id, intent, companion_visible, created_at, updated_at)
  on public.companion_rsvps to authenticated;
grant insert (plan_id, user_id, intent, companion_visible)
  on public.companion_rsvps to authenticated;
grant update (intent, companion_visible)
  on public.companion_rsvps to authenticated;
grant delete on public.companion_rsvps to authenticated;

create or replace function public.event_intention_sources()
returns table (
  activity_key text,
  user_id uuid,
  intent text,
  companion_visible boolean,
  intent_priority integer,
  detail_priority integer,
  source_updated_at timestamptz,
  source_id uuid,
  plan_title text,
  plan_starts_at timestamptz,
  plan_location text,
  plan_description text
)
language sql
stable
security definer
set search_path = ''
as $$
  select
    case when p.normalized_source_url is null then 'plan:' || p.id::text else 'url:' || p.normalized_source_url end,
    r.user_id,
    r.intent,
    r.companion_visible,
    1 as intent_priority,
    3 as detail_priority,
    r.updated_at as source_updated_at,
    p.id as source_id,
    p.title as plan_title,
    p.starts_at as plan_starts_at,
    p.location as plan_location,
    p.description as plan_description
  from public.plans as p
  join public.communities as c on c.id = p.community_id
  join public.rsvps as r on r.plan_id = p.id
  where p.status = 'published'
    and c.status = 'active'
    and c.visibility = 'public'
    and (p.starts_at is null or p.starts_at >= now())

  union all

  select
    case when cp.normalized_source_url is null then 'companion:' || cp.id::text else 'url:' || cp.normalized_source_url end,
    r.user_id,
    r.intent,
    r.companion_visible,
    1 as intent_priority,
    2 as detail_priority,
    r.updated_at as source_updated_at,
    cp.id as source_id,
    cp.title as plan_title,
    cp.starts_at as plan_starts_at,
    cp.location as plan_location,
    cp.description as plan_description
  from public.companion_plans as cp
  join public.companion_rsvps as r on r.plan_id = cp.id
  where cp.status = 'published'
    and (cp.starts_at is null or cp.starts_at >= now())

  union all

  select
    'url:' || pp.normalized_source_url,
    pp.user_id,
    'going'::text as intent,
    pp.companion_visible,
    2 as intent_priority,
    1 as detail_priority,
    pp.updated_at as source_updated_at,
    pp.id as source_id,
    pp.title as plan_title,
    pp.starts_at as plan_starts_at,
    pp.location as plan_location,
    pp.description as plan_description
  from public.personal_plans as pp
  where pp.normalized_source_url is not null
    and (pp.starts_at is null or pp.starts_at >= now());
$$;

create or replace function public.get_public_event_interest_counts(
  requested_plan_ids uuid[],
  requested_companion_plan_ids uuid[]
)
returns table (
  event_type text,
  event_id uuid,
  going_count bigint,
  together_count bigint,
  total_count bigint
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
  ), ranked_interests as (
    select
      target.event_type,
      target.event_id,
      source.user_id,
      source.intent,
      row_number() over (
        partition by target.event_type, target.event_id, source.user_id
        order by source.intent_priority asc, source.source_updated_at desc, source.source_id
      ) as interest_rank
    from requested_events as target
    join public.event_intention_sources() as source
      on source.activity_key = target.activity_key
  ), deduplicated_interests as (
    select event_type, event_id, user_id, intent
    from ranked_interests
    where interest_rank = 1
  )
  select
    target.event_type,
    target.event_id,
    count(deduplicated.user_id) filter (where deduplicated.intent = 'going') as going_count,
    count(deduplicated.user_id) filter (where deduplicated.intent = 'together') as together_count,
    count(deduplicated.user_id) as total_count
  from requested_events as target
  left join deduplicated_interests as deduplicated
    on deduplicated.event_type = target.event_type
   and deduplicated.event_id = target.event_id
  group by target.event_type, target.event_id;
$$;

create or replace function public.get_public_event_companions(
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
  plan_description text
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
    visible.plan_description
  from visible_ranked as visible
  join public.profiles as profile on profile.id = visible.user_id
  where visible.participant_rank = 1
  order by visible.event_type, visible.event_id, profile.display_name;
$$;

create or replace function public.get_my_companion_plan_ids()
returns table (plan_id uuid)
language sql
stable
security definer
set search_path = ''
as $$
  select cp.id
  from public.companion_plans as cp
  where auth.uid() is not null
    and (cp.created_by = auth.uid() or public.is_admin());
$$;

-- Retain the original RPC shape for older clients, but apply the unified link count.
create or replace function public.get_plan_interest_counts(requested_plan_ids uuid[])
returns table (plan_id uuid, going_count bigint, together_count bigint)
language sql
stable
security definer
set search_path = ''
as $$
  select counts.event_id, counts.going_count, counts.together_count
  from public.get_public_event_interest_counts(requested_plan_ids, array[]::uuid[]) as counts
  where counts.event_type = 'plan';
$$;

revoke all on function public.add_companion_plan_creator_rsvp() from public, anon, authenticated;
revoke all on function public.event_intention_sources() from public, anon, authenticated;
revoke all on function public.get_public_event_interest_counts(uuid[], uuid[]) from public, anon, authenticated;
revoke all on function public.get_public_event_companions(uuid[], uuid[]) from public, anon, authenticated;
revoke all on function public.get_my_companion_plan_ids() from public, anon, authenticated;
revoke all on function public.get_plan_interest_counts(uuid[]) from public, anon, authenticated;

grant execute on function public.get_public_event_interest_counts(uuid[], uuid[]) to anon, authenticated;
grant execute on function public.get_public_event_companions(uuid[], uuid[]) to authenticated;
grant execute on function public.get_my_companion_plan_ids() to authenticated;
grant execute on function public.get_plan_interest_counts(uuid[]) to anon, authenticated;
