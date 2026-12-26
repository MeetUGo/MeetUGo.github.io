-- Community activities are drafts until an authorized manager explicitly publishes them.
-- Registration writes and link-only access are mediated by narrowly scoped SECURITY DEFINER RPCs.

create or replace function public.valid_activity_registration_fields(p_fields jsonb)
returns boolean
language plpgsql
immutable
set search_path = ''
as $$
declare
  selected_field jsonb;
  selected_option text;
  selected_id text;
  selected_type text;
  selected_label text;
  seen_ids text[] := array[]::text[];
  seen_options text[];
begin
  if p_fields is null or jsonb_typeof(p_fields) <> 'array' then
    return false;
  end if;
  if jsonb_array_length(p_fields) > 20 then
    return false;
  end if;

  for selected_field in
    select value from jsonb_array_elements(p_fields) as items(value)
  loop
    if jsonb_typeof(selected_field) <> 'object'
      or not (selected_field ?& array['id', 'label', 'type', 'required']::text[])
      or exists (
        select 1 from jsonb_object_keys(selected_field) as keys(key)
        where key not in ('id', 'label', 'type', 'required', 'options')
      ) then
      return false;
    end if;

    selected_id := selected_field ->> 'id';
    selected_type := selected_field ->> 'type';
    selected_label := btrim(selected_field ->> 'label');
    if selected_id is null or selected_id !~ '^[A-Za-z0-9_-]{8,64}$'
      or lower(selected_id) = any(seen_ids)
      or selected_label is null or char_length(selected_label) not between 1 and 80
      or selected_type is null or selected_type not in ('text', 'email', 'select', 'checkbox')
      or jsonb_typeof(selected_field -> 'required') <> 'boolean' then
      return false;
    end if;
    seen_ids := array_append(seen_ids, lower(selected_id));

    if selected_type = 'select' then
      if jsonb_typeof(selected_field -> 'options') <> 'array'
        or jsonb_array_length(selected_field -> 'options') not between 2 and 20 then
        return false;
      end if;
      seen_options := array[]::text[];
      if exists (
        select 1
        from jsonb_array_elements(selected_field -> 'options') as options(value)
        where jsonb_typeof(value) <> 'string'
      ) then
        return false;
      end if;
      for selected_option in
        select value from jsonb_array_elements_text(selected_field -> 'options') as options(value)
      loop
        if char_length(btrim(selected_option)) not between 1 and 80
          or lower(btrim(selected_option)) = any(seen_options) then
          return false;
        end if;
        seen_options := array_append(seen_options, lower(btrim(selected_option)));
      end loop;
    elsif selected_field ? 'options' then
      return false;
    end if;
  end loop;

  return true;
exception when others then
  return false;
end;
$$;

create or replace function public.valid_activity_registration_answers(p_fields jsonb, p_answers jsonb)
returns boolean
language plpgsql
immutable
set search_path = ''
as $$
declare
  selected_field jsonb;
  selected_answer jsonb;
  selected_key text;
  selected_type text;
  selected_value text;
  selected_answer_count integer;
begin
  if not public.valid_activity_registration_fields(p_fields)
    or p_answers is null
    or jsonb_typeof(p_answers) <> 'object' then
    return false;
  end if;
  select count(*) into selected_answer_count from jsonb_object_keys(p_answers);
  if selected_answer_count > 20 then
    return false;
  end if;

  for selected_key, selected_answer in
    select key, value from jsonb_each(p_answers) as answers(key, value)
  loop
    select value into selected_field
    from jsonb_array_elements(p_fields) as fields(value)
    where value ->> 'id' = selected_key;
    if selected_field is null then
      return false;
    end if;

    selected_type := selected_field ->> 'type';
    selected_value := selected_answer #>> '{}';
    if selected_type in ('text', 'email') then
      if jsonb_typeof(selected_answer) <> 'string'
        or char_length(selected_value) > (case when selected_type = 'email' then 254 else 500 end) then
        return false;
      end if;
      if selected_type = 'email' and selected_value <> ''
        and selected_value !~ '^[^[:space:]@]+@[^[:space:]@]+[.][^[:space:]@]+$' then
        return false;
      end if;
    elsif selected_type = 'select' then
      if jsonb_typeof(selected_answer) <> 'string'
        or (
          selected_value <> ''
          and not (selected_field -> 'options' ? selected_value)
        ) then
        return false;
      end if;
    elsif selected_type = 'checkbox' and jsonb_typeof(selected_answer) <> 'boolean' then
      return false;
    end if;
  end loop;

  for selected_field in
    select value from jsonb_array_elements(p_fields) as fields(value)
  loop
    if (selected_field ->> 'required')::boolean then
      selected_key := selected_field ->> 'id';
      if not (p_answers ? selected_key) then
        return false;
      end if;
      selected_answer := p_answers -> selected_key;
      selected_type := selected_field ->> 'type';
      if (selected_type in ('text', 'email', 'select') and btrim(coalesce(selected_answer #>> '{}', '')) = '')
        or (selected_type = 'checkbox' and selected_answer <> 'true'::jsonb) then
        return false;
      end if;
    end if;
  end loop;

  return true;
exception when others then
  return false;
end;
$$;

revoke all on function public.valid_activity_registration_fields(jsonb) from public, anon, authenticated;
revoke all on function public.valid_activity_registration_answers(jsonb, jsonb) from public, anon, authenticated;
grant execute on function public.valid_activity_registration_fields(jsonb) to authenticated;

alter table public.plans alter column status set default 'draft';
alter table public.plans drop constraint if exists plans_status_check;
alter table public.plans
  add constraint plans_status_check check (status in ('draft', 'published', 'archived'));
alter table public.plans
  add column visibility text not null default 'public',
  add column registration_requires_approval boolean not null default false,
  add column registration_fields jsonb not null default '[]'::jsonb;
alter table public.plans
  add constraint plans_visibility_check check (visibility in ('public', 'members', 'link')),
  add constraint plans_registration_fields_valid_check
    check (public.valid_activity_registration_fields(registration_fields));

-- Link tokens live in a table with no browser-role table privileges. A share token is
-- returned only by a manager RPC and is never selectable from the plans view.
create table public.activity_share_links (
  plan_id uuid primary key references public.plans (id) on delete cascade,
  token uuid not null unique default gen_random_uuid(),
  created_at timestamptz not null default now()
);
alter table public.activity_share_links enable row level security;
revoke all on table public.activity_share_links from public, anon, authenticated;

create table public.activity_registrations (
  id uuid primary key default gen_random_uuid(),
  plan_id uuid not null references public.plans (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  status text not null check (status in ('pending', 'approved', 'rejected', 'withdrawn')),
  form_snapshot jsonb not null check (public.valid_activity_registration_fields(form_snapshot)),
  answers jsonb not null default '{}'::jsonb,
  reviewed_by uuid references auth.users (id) on delete set null,
  reviewed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (plan_id, user_id),
  constraint activity_registrations_answers_valid_check
    check (public.valid_activity_registration_answers(form_snapshot, answers))
);
create index activity_registrations_plan_status_created_idx
  on public.activity_registrations (plan_id, status, created_at);
create index activity_registrations_user_plan_idx
  on public.activity_registrations (user_id, plan_id);
create trigger activity_registrations_touch_updated_at
before update on public.activity_registrations
for each row execute function public.touch_updated_at();
alter table public.activity_registrations enable row level security;
revoke all on table public.activity_registrations from public, anon, authenticated;
grant select (plan_id, user_id, status, created_at, updated_at)
  on public.activity_registrations to authenticated;

create policy activity_registrations_read_self_or_manager
  on public.activity_registrations for select to authenticated
  using (
    user_id = auth.uid()
    or exists (
      select 1 from public.plans as plan
      where plan.id = plan_id
        and (
          public.can_manage_community_permission(plan.community_id, 'view_rsvps')
          or public.can_manage_activity_permission(plan.id, plan.community_id, 'view_rsvps')
        )
    )
  );

-- A link-only plan is intentionally absent from direct table reads, including for
-- signed-in non-members. The bearer-token RPC below is its only read route.
drop policy if exists plans_read_visible_communities on public.plans;
create policy plans_read_visible_communities
  on public.plans for select to anon, authenticated
  using (
    public.is_admin()
    or public.can_access_managed_activity(id, community_id)
    or (
      status = 'published'
      and exists (
        select 1 from public.communities as community
        where community.id = community_id
          and community.status = 'active'
          and (
            (visibility = 'public' and community.visibility = 'public')
            or (visibility = 'members' and public.is_community_member(community.id))
          )
      )
    )
  );

drop policy if exists plans_create_by_community_manager on public.plans;
create policy plans_create_by_community_manager
  on public.plans for insert to authenticated
  with check (
    created_by = auth.uid()
    and status = 'draft'
    and public.can_manage_community_permission(community_id, 'manage_activities')
    and exists (
      select 1 from public.communities as community
      where community.id = community_id and community.status = 'active'
    )
  );

-- Publishing is exclusively through set_activity_publication_status(). Keep direct
-- edits for event content/configuration, but remove any broad UPDATE and status grant.
revoke update on table public.plans from anon, authenticated;
revoke update (status) on table public.plans from anon, authenticated;
grant update (
  community_id, title, starts_at, ends_at, time_zone, location, latitude, longitude,
  description, source_url, visibility, registration_requires_approval, registration_fields
) on table public.plans to authenticated;
revoke insert on table public.plans from anon, authenticated;
revoke insert (status) on table public.plans from anon, authenticated;
grant insert (
  community_id, title, starts_at, ends_at, time_zone, location, latitude, longitude,
  description, source_url, created_by, visibility, registration_requires_approval, registration_fields
) on table public.plans to authenticated;
grant select (visibility, registration_requires_approval, registration_fields)
  on table public.plans to anon, authenticated;

-- Old community RSVP rows are retained for their owners but are no longer a public
-- response channel. New community activity submissions use activity_registrations.
drop policy if exists rsvps_read_self_or_community_manager on public.rsvps;
drop policy if exists rsvps_read_self on public.rsvps;
create policy rsvps_read_self
  on public.rsvps for select to authenticated using (user_id = auth.uid());
drop policy if exists rsvps_create_for_joined_community on public.rsvps;
drop policy if exists rsvps_update_self on public.rsvps;
drop policy if exists rsvps_delete_self on public.rsvps;
revoke insert on table public.rsvps from anon, authenticated;
revoke insert (plan_id, user_id, intent, companion_visible) on table public.rsvps from authenticated;
revoke update on table public.rsvps from anon, authenticated;
revoke update (intent, companion_visible) on table public.rsvps from authenticated;
revoke delete on table public.rsvps from anon, authenticated;
revoke all on function public.get_activity_rsvps(uuid) from public, anon, authenticated;

create or replace function public.revoke_unavailable_activity_share_link()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.visibility <> 'link' or new.status <> 'published' then
    delete from public.activity_share_links where plan_id = new.id;
  end if;
  return new;
end;
$$;
revoke all on function public.revoke_unavailable_activity_share_link() from public, anon, authenticated;
drop trigger if exists plans_revoke_unavailable_activity_share_link on public.plans;
create trigger plans_revoke_unavailable_activity_share_link
after update of visibility, status on public.plans
for each row execute function public.revoke_unavailable_activity_share_link();

create or replace function public.set_activity_publication_status(target_plan_id uuid, requested_status text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  selected_community_id uuid;
  selected_starts_at timestamptz;
begin
  if auth.uid() is null then
    raise exception 'Authentication required' using errcode = '42501';
  end if;
  if requested_status not in ('draft', 'published', 'archived') then
    raise exception 'Invalid activity status' using errcode = '22023';
  end if;
  select plan.community_id, plan.starts_at
    into selected_community_id, selected_starts_at
  from public.plans as plan
  where plan.id = target_plan_id
  for update;
  if not found or not public.can_manage_activity_permission(target_plan_id, selected_community_id, 'edit_activity') then
    raise exception 'Activity edit permission required' using errcode = '42501';
  end if;
  if requested_status = 'published' and (
    selected_starts_at is null
    or not exists (
      select 1 from public.communities as community
      where community.id = selected_community_id and community.status = 'active'
    )
  ) then
    raise exception 'An activity can be published only in an active community with a start time' using errcode = '23514';
  end if;
  update public.plans set status = requested_status where id = target_plan_id;
end;
$$;

create or replace function public.get_or_create_activity_share_link(target_plan_id uuid)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  selected_community_id uuid;
  selected_token uuid;
begin
  if auth.uid() is null then
    raise exception 'Authentication required' using errcode = '42501';
  end if;
  select plan.community_id into selected_community_id
  from public.plans as plan
  join public.communities as community on community.id = plan.community_id
  where plan.id = target_plan_id
    and plan.status = 'published'
    and plan.visibility = 'link'
    and community.status = 'active';
  if selected_community_id is null
    or not public.can_manage_activity_permission(target_plan_id, selected_community_id, 'edit_activity') then
    raise exception 'Only an activity editor can retrieve this active private share link' using errcode = '42501';
  end if;

  insert into public.activity_share_links (plan_id) values (target_plan_id)
  on conflict (plan_id) do nothing;
  select link.token into selected_token
  from public.activity_share_links as link where link.plan_id = target_plan_id;
  return selected_token;
end;
$$;

create or replace function public.rotate_activity_share_link(target_plan_id uuid)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  selected_community_id uuid;
  selected_token uuid;
begin
  if auth.uid() is null then
    raise exception 'Authentication required' using errcode = '42501';
  end if;
  select plan.community_id into selected_community_id
  from public.plans as plan
  join public.communities as community on community.id = plan.community_id
  where plan.id = target_plan_id
    and plan.status = 'published'
    and plan.visibility = 'link'
    and community.status = 'active';
  if selected_community_id is null
    or not public.can_manage_activity_permission(target_plan_id, selected_community_id, 'edit_activity') then
    raise exception 'Only an activity editor can rotate this active private share link' using errcode = '42501';
  end if;

  insert into public.activity_share_links (plan_id) values (target_plan_id)
  on conflict (plan_id) do update set token = gen_random_uuid(), created_at = now()
  returning token into selected_token;
  return selected_token;
end;
$$;

create or replace function public.get_link_shared_activity(p_share_token uuid)
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  select jsonb_build_object(
    'id', plan.id,
    'community_id', plan.community_id,
    'community_name', community.name,
    'title', plan.title,
    'starts_at', plan.starts_at,
    'ends_at', plan.ends_at,
    'time_zone', plan.time_zone,
    'location', plan.location,
    'latitude', plan.latitude,
    'longitude', plan.longitude,
    'description', plan.description,
    'status', plan.status,
    'visibility', plan.visibility,
    'registration_requires_approval', plan.registration_requires_approval,
    'registration_fields', plan.registration_fields
  )
  from public.activity_share_links as link
  join public.plans as plan on plan.id = link.plan_id
  join public.communities as community on community.id = plan.community_id
  where link.token = p_share_token
    and plan.status = 'published'
    and plan.visibility = 'link'
    and community.status = 'active';
$$;

create or replace function public.get_activity_registration_context(target_plan_id uuid, p_share_token uuid default null)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  selected_plan public.plans%rowtype;
  selected_community public.communities%rowtype;
  selected_status text;
  selected_answers jsonb;
begin
  if auth.uid() is null then
    raise exception 'Authentication required' using errcode = '42501';
  end if;

  select plan.* into selected_plan
  from public.plans as plan
  where plan.id = target_plan_id
    and plan.status = 'published';
  if not found then
    raise exception 'Activity is unavailable' using errcode = 'P0002';
  end if;
  select community.* into selected_community
  from public.communities as community
  where community.id = selected_plan.community_id
    and community.status = 'active';
  if not found then
    raise exception 'Activity is unavailable' using errcode = 'P0002';
  end if;

  if not (
    (selected_plan.visibility = 'public' and selected_community.visibility = 'public')
    or (selected_plan.visibility = 'members' and public.is_community_member(selected_plan.community_id))
    or (
      selected_plan.visibility = 'link'
      and (
        (
          p_share_token is not null
          and exists (
            select 1 from public.activity_share_links as link
            where link.plan_id = selected_plan.id and link.token = p_share_token
          )
        )
        or exists (
          select 1 from public.activity_registrations as registration
          where registration.plan_id = selected_plan.id and registration.user_id = auth.uid()
        )
      )
    )
  ) then
    raise exception 'A valid public, member, or private share link is required' using errcode = '42501';
  end if;

  select registration.status, registration.answers
    into selected_status, selected_answers
  from public.activity_registrations as registration
  where registration.plan_id = selected_plan.id and registration.user_id = auth.uid();

  return jsonb_build_object(
    'id', selected_plan.id,
    'community_id', selected_plan.community_id,
    'community_name', selected_community.name,
    'title', selected_plan.title,
    'starts_at', selected_plan.starts_at,
    'ends_at', selected_plan.ends_at,
    'time_zone', selected_plan.time_zone,
    'location', selected_plan.location,
    'latitude', selected_plan.latitude,
    'longitude', selected_plan.longitude,
    'description', selected_plan.description,
    'status', selected_plan.status,
    'visibility', selected_plan.visibility,
    'registration_requires_approval', selected_plan.registration_requires_approval,
    'registration_fields', selected_plan.registration_fields,
    'my_registration_status', selected_status,
    'my_answers', coalesce(selected_answers, '{}'::jsonb)
  );
end;
$$;

create or replace function public.submit_activity_registration(
  target_plan_id uuid,
  p_share_token uuid,
  p_answers jsonb
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  selected_plan public.plans%rowtype;
  selected_community public.communities%rowtype;
  next_status text;
begin
  if auth.uid() is null then
    raise exception 'Authentication required' using errcode = '42501';
  end if;

  select plan.* into selected_plan
  from public.plans as plan
  where plan.id = target_plan_id
    and plan.status = 'published'
  for update;
  if not found then
    raise exception 'Activity is unavailable' using errcode = 'P0002';
  end if;
  select community.* into selected_community
  from public.communities as community
  where community.id = selected_plan.community_id
    and community.status = 'active';
  if not found then
    raise exception 'Activity is unavailable' using errcode = 'P0002';
  end if;

  if not (
    (selected_plan.visibility = 'public' and selected_community.visibility = 'public')
    or (selected_plan.visibility = 'members' and public.is_community_member(selected_plan.community_id))
    or (
      selected_plan.visibility = 'link'
      and (
        (
          p_share_token is not null
          and exists (
            select 1 from public.activity_share_links as link
            where link.plan_id = selected_plan.id and link.token = p_share_token
          )
        )
        or exists (
          select 1 from public.activity_registrations as registration
          where registration.plan_id = selected_plan.id and registration.user_id = auth.uid()
        )
      )
    )
  ) then
    raise exception 'A valid public, member, or private share link is required' using errcode = '42501';
  end if;

  if not public.valid_activity_registration_answers(selected_plan.registration_fields, p_answers) then
    raise exception 'Registration answers do not match the current form' using errcode = '22023';
  end if;
  next_status := case when selected_plan.registration_requires_approval then 'pending' else 'approved' end;
  insert into public.activity_registrations (
    plan_id, user_id, status, form_snapshot, answers, reviewed_by, reviewed_at
  ) values (
    selected_plan.id, auth.uid(), next_status, selected_plan.registration_fields, p_answers, null, null
  )
  on conflict (plan_id, user_id) do update
    set status = excluded.status,
        form_snapshot = excluded.form_snapshot,
        answers = excluded.answers,
        reviewed_by = null,
        reviewed_at = null,
        updated_at = now();

  return jsonb_build_object('plan_id', selected_plan.id, 'status', next_status);
end;
$$;

create or replace function public.get_my_activity_registrations()
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  registration_rows jsonb;
begin
  if auth.uid() is null then
    raise exception 'Authentication required' using errcode = '42501';
  end if;

  select coalesce(jsonb_agg(jsonb_build_object(
    'plan_id', plan.id,
    'community_id', plan.community_id,
    'community_name', community.name,
    'community_visibility', community.visibility,
    'community_status', community.status,
    'title', plan.title,
    'starts_at', plan.starts_at,
    'ends_at', plan.ends_at,
    'time_zone', plan.time_zone,
    'location', plan.location,
    'latitude', plan.latitude,
    'longitude', plan.longitude,
    'description', plan.description,
    'status', registration.status,
    'visibility', plan.visibility
  ) order by plan.starts_at nulls last, registration.updated_at desc), '[]'::jsonb)
    into registration_rows
  from public.activity_registrations as registration
  join public.plans as plan on plan.id = registration.plan_id
  join public.communities as community on community.id = plan.community_id
  where registration.user_id = auth.uid()
    and plan.status = 'published'
    and community.status = 'active'
    and (
      (plan.visibility = 'public' and community.visibility = 'public')
      or (plan.visibility = 'members' and public.is_community_member(community.id))
      or plan.visibility = 'link'
    );
  return registration_rows;
end;
$$;

create or replace function public.get_activity_registrations(target_plan_id uuid)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  selected_community_id uuid;
  registration_rows jsonb;
begin
  if auth.uid() is null then
    raise exception 'Authentication required' using errcode = '42501';
  end if;
  select plan.community_id into selected_community_id
  from public.plans as plan
  join public.communities as community on community.id = plan.community_id
  where plan.id = target_plan_id and community.status = 'active';
  if selected_community_id is null
    or not (
      public.can_manage_community_permission(selected_community_id, 'view_rsvps')
      or public.can_manage_activity_permission(target_plan_id, selected_community_id, 'view_rsvps')
    ) then
    raise exception 'Registration-view permission required for this activity' using errcode = '42501';
  end if;

  select coalesce(jsonb_agg(jsonb_build_object(
    'user_id', registration.user_id,
    'display_name', coalesce(nullif(btrim(profile.display_name), ''), 'MeetUGo member'),
    'status', registration.status,
    'fields', registration.form_snapshot,
    'answers', registration.answers,
    'created_at', registration.created_at,
    'reviewed_at', registration.reviewed_at
  ) order by case registration.status when 'pending' then 0 when 'approved' then 1 when 'rejected' then 2 else 3 end,
    registration.created_at), '[]'::jsonb)
    into registration_rows
  from public.activity_registrations as registration
  left join public.profiles as profile on profile.id = registration.user_id
  where registration.plan_id = target_plan_id;
  return registration_rows;
end;
$$;

create or replace function public.review_activity_registration(
  target_plan_id uuid,
  target_user_id uuid,
  requested_decision text
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  selected_community_id uuid;
  selected_status text;
begin
  if auth.uid() is null then
    raise exception 'Authentication required' using errcode = '42501';
  end if;
  if requested_decision not in ('approved', 'rejected') then
    raise exception 'Decision must be approved or rejected' using errcode = '22023';
  end if;

  select plan.community_id into selected_community_id
  from public.plans as plan
  join public.communities as community on community.id = plan.community_id
  where plan.id = target_plan_id and community.status = 'active';
  if selected_community_id is null
    or not (
      public.can_manage_community_permission(selected_community_id, 'manage_activities')
      or public.can_manage_activity_permission(target_plan_id, selected_community_id, 'edit_activity')
    ) then
    raise exception 'Activity-edit permission required to review registrations' using errcode = '42501';
  end if;

  select registration.status into selected_status
  from public.activity_registrations as registration
  where registration.plan_id = target_plan_id and registration.user_id = target_user_id
  for update;
  if not found or selected_status <> 'pending' then
    raise exception 'Pending registration not found' using errcode = 'P0002';
  end if;
  update public.activity_registrations
  set status = requested_decision, reviewed_by = auth.uid(), reviewed_at = now()
  where plan_id = target_plan_id and user_id = target_user_id;
end;
$$;

-- The legacy interest-count feature still matches companion/personal plans by URL,
-- but community activities no longer contribute or disclose old RSVP rows.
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
    case when companion.normalized_source_url is null then 'companion:' || companion.id::text else 'url:' || companion.normalized_source_url end,
    response.user_id,
    response.intent,
    response.companion_visible,
    1,
    2,
    response.updated_at,
    companion.id,
    companion.title,
    companion.starts_at,
    companion.location,
    companion.description
  from public.companion_plans as companion
  join public.companion_rsvps as response on response.plan_id = companion.id
  where companion.status = 'published'
    and (companion.starts_at is null or companion.starts_at >= now())

  union all

  select
    'url:' || personal.normalized_source_url,
    personal.user_id,
    'going'::text,
    personal.companion_visible,
    2,
    1,
    personal.updated_at,
    personal.id,
    personal.title,
    personal.starts_at,
    personal.location,
    personal.description
  from public.personal_plans as personal
  where personal.normalized_source_url is not null
    and (personal.starts_at is null or personal.starts_at >= now());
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
      plan.id as event_id,
      case when plan.normalized_source_url is null then 'plan:' || plan.id::text else 'url:' || plan.normalized_source_url end as activity_key
    from public.plans as plan
    join public.communities as community on community.id = plan.community_id
    where plan.id = any(coalesce(requested_plan_ids, array[]::uuid[]))
      and plan.status = 'published'
      and plan.visibility = 'public'
      and community.status = 'active'
      and community.visibility = 'public'
      and (plan.starts_at is null or plan.starts_at >= now())

    union all

    select
      'companion'::text as event_type,
      companion.id as event_id,
      case when companion.normalized_source_url is null then 'companion:' || companion.id::text else 'url:' || companion.normalized_source_url end as activity_key
    from public.companion_plans as companion
    where companion.id = any(coalesce(requested_companion_plan_ids, array[]::uuid[]))
      and companion.status = 'published'
      and (companion.starts_at is null or companion.starts_at >= now())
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
    join public.event_intention_sources() as source on source.activity_key = target.activity_key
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
  plan_ends_at timestamptz,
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
      plan.id as event_id,
      case when plan.normalized_source_url is null then 'plan:' || plan.id::text else 'url:' || plan.normalized_source_url end as activity_key
    from public.plans as plan
    join public.communities as community on community.id = plan.community_id
    where plan.id = any(coalesce(requested_plan_ids, array[]::uuid[]))
      and plan.status = 'published'
      and plan.visibility = 'public'
      and community.status = 'active'
      and community.visibility = 'public'
      and (plan.starts_at is null or plan.starts_at >= now())

    union all

    select
      'companion'::text as event_type,
      companion.id as event_id,
      case when companion.normalized_source_url is null then 'companion:' || companion.id::text else 'url:' || companion.normalized_source_url end as activity_key
    from public.companion_plans as companion
    where companion.id = any(coalesce(requested_companion_plan_ids, array[]::uuid[]))
      and companion.status = 'published'
      and (companion.starts_at is null or companion.starts_at >= now())
  ), eligible_events as (
    select target.event_type, target.event_id, target.activity_key
    from requested_events as target
    where auth.uid() is not null and exists (
      select 1 from public.event_intention_sources() as own_interest
      where own_interest.activity_key = target.activity_key and own_interest.user_id = auth.uid()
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
        when 1 then (select personal.ends_at from public.personal_plans as personal where personal.id = source.source_id)
        when 2 then (select companion.ends_at from public.companion_plans as companion where companion.id = source.source_id)
        when 3 then (select community.ends_at from public.plans as community where community.id = source.source_id)
      end as plan_ends_at,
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
    join public.event_intention_sources() as source on source.activity_key = target.activity_key
    join public.profiles as profile on profile.id = source.user_id
    where source.companion_visible and source.user_id <> auth.uid()
  )
  select
    visible.event_type,
    visible.event_id,
    profile.display_name,
    profile.avatar_url,
    visible.intent,
    visible.plan_title,
    visible.plan_starts_at,
    visible.plan_ends_at,
    visible.plan_location,
    visible.plan_description,
    visible.plan_time_zone
  from visible_ranked as visible
  join public.profiles as profile on profile.id = visible.user_id
  where visible.participant_rank = 1
  order by visible.event_type, visible.event_id, profile.display_name;
$$;

revoke all on function public.event_intention_sources() from public, anon, authenticated;
revoke all on function public.get_public_event_interest_counts(uuid[], uuid[]) from public, anon, authenticated;
revoke all on function public.get_public_event_companions(uuid[], uuid[]) from public, anon, authenticated;
revoke all on function public.set_activity_publication_status(uuid, text) from public, anon, authenticated;
revoke all on function public.get_or_create_activity_share_link(uuid) from public, anon, authenticated;
revoke all on function public.rotate_activity_share_link(uuid) from public, anon, authenticated;
revoke all on function public.get_link_shared_activity(uuid) from public, anon, authenticated;
revoke all on function public.get_activity_registration_context(uuid, uuid) from public, anon, authenticated;
revoke all on function public.submit_activity_registration(uuid, uuid, jsonb) from public, anon, authenticated;
revoke all on function public.get_my_activity_registrations() from public, anon, authenticated;
revoke all on function public.get_activity_registrations(uuid) from public, anon, authenticated;
revoke all on function public.review_activity_registration(uuid, uuid, text) from public, anon, authenticated;
grant execute on function public.get_public_event_interest_counts(uuid[], uuid[]) to anon, authenticated;
grant execute on function public.get_public_event_companions(uuid[], uuid[]) to authenticated;
grant execute on function public.set_activity_publication_status(uuid, text) to authenticated;
grant execute on function public.get_or_create_activity_share_link(uuid) to authenticated;
grant execute on function public.rotate_activity_share_link(uuid) to authenticated;
grant execute on function public.get_link_shared_activity(uuid) to anon, authenticated;
grant execute on function public.get_activity_registration_context(uuid, uuid) to authenticated;
grant execute on function public.submit_activity_registration(uuid, uuid, jsonb) to authenticated;
grant execute on function public.get_my_activity_registrations() to authenticated;
grant execute on function public.get_activity_registrations(uuid) to authenticated;
grant execute on function public.review_activity_registration(uuid, uuid, text) to authenticated;

notify pgrst, 'reload schema';
