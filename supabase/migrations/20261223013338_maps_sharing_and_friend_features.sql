-- Location pins, friend-only plans, QR friendships, guest invitations and mutual event-meeting confirmations.

-- Optional coordinates are collected only when a creator selects a place on the map.
alter table public.plans
  add column latitude double precision,
  add column longitude double precision,
  add constraint plans_location_coordinates_check
    check ((latitude is null and longitude is null) or
      (latitude is not null and longitude is not null
        and latitude between -90 and 90 and longitude between -180 and 180));
alter table public.companion_plans
  add column latitude double precision,
  add column longitude double precision,
  add constraint companion_plans_location_coordinates_check
    check ((latitude is null and longitude is null) or
      (latitude is not null and longitude is not null
        and latitude between -90 and 90 and longitude between -180 and 180));
alter table public.personal_plans
  add column latitude double precision,
  add column longitude double precision,
  add constraint personal_plans_location_coordinates_check
    check ((latitude is null and longitude is null) or
      (latitude is not null and longitude is not null
        and latitude between -90 and 90 and longitude between -180 and 180));

-- Public plan cards may display map links; no other plan columns or policies are broadened.
grant select (latitude, longitude) on public.plans to anon, authenticated;
grant insert (latitude, longitude) on public.plans to authenticated;
grant update (latitude, longitude) on public.plans to authenticated;
grant select (latitude, longitude) on public.companion_plans to anon, authenticated;
grant insert (latitude, longitude) on public.companion_plans to authenticated;
grant update (latitude, longitude) on public.companion_plans to authenticated;

-- One-to-one canonical friend edge; writes happen only through the QR/RPC flow.
create table public.friendships (
  user_low uuid not null references auth.users (id) on delete cascade,
  user_high uuid not null references auth.users (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_low, user_high),
  constraint friendships_distinct_users_check check (user_low < user_high)
);
create index friendships_user_high_idx on public.friendships (user_high, user_low);
alter table public.friendships enable row level security;
create policy friendships_read_self
  on public.friendships for select to authenticated
  using (user_low = auth.uid() or user_high = auth.uid());
revoke all on table public.friendships from anon, authenticated;
grant select on public.friendships to authenticated;

create or replace function public.are_friends(user_a uuid, user_b uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select user_a is not null and user_b is not null and user_a <> user_b and exists (
    select 1 from public.friendships as f
    where f.user_low = least(user_a, user_b) and f.user_high = greatest(user_a, user_b)
  );
$$;
revoke all on function public.are_friends(uuid, uuid) from public, anon, authenticated;

-- The QR token is private to its owner; scanners can resolve only the profile summary.
create table public.friend_qr_codes (
  user_id uuid primary key references auth.users (id) on delete cascade,
  code uuid not null unique default gen_random_uuid(),
  created_at timestamptz not null default now()
);
alter table public.friend_qr_codes enable row level security;
create policy friend_qr_codes_read_owner
  on public.friend_qr_codes for select to authenticated using (user_id = auth.uid());
revoke all on table public.friend_qr_codes from anon, authenticated;

create or replace function public.get_my_friend_qr_code()
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  result_code uuid;
begin
  if auth.uid() is null then
    raise exception 'Authentication required' using errcode = '42501';
  end if;
  insert into public.friend_qr_codes (user_id) values (auth.uid())
  on conflict (user_id) do nothing;
  select code into result_code from public.friend_qr_codes where user_id = auth.uid();
  return result_code;
end;
$$;

create or replace function public.lookup_friend_qr_code(p_code uuid)
returns table (user_id uuid, display_name text, avatar_url text)
language sql
stable
security definer
set search_path = ''
as $$
  select profile.id, profile.display_name, profile.avatar_url
  from public.friend_qr_codes as qr
  join public.profiles as profile on profile.id = qr.user_id
  where qr.code = p_code;
$$;

create or replace function public.get_my_friends()
returns table (user_id uuid, display_name text, avatar_url text, connected_at timestamptz)
language sql
stable
security definer
set search_path = ''
as $$
  select profile.id, profile.display_name, profile.avatar_url, friendship.created_at
  from public.friendships as friendship
  join public.profiles as profile
    on profile.id = case when friendship.user_low = auth.uid() then friendship.user_high else friendship.user_low end
  where auth.uid() is not null
    and auth.uid() in (friendship.user_low, friendship.user_high)
  order by lower(profile.display_name), profile.id;
$$;

-- Guest submissions keep email private, require explicit consent, and are throttled per QR owner.
create table public.friend_guest_contacts (
  id uuid primary key default gen_random_uuid(),
  owner_user_id uuid not null references auth.users (id) on delete cascade,
  display_name text not null check (char_length(btrim(display_name)) between 1 and 80),
  email text,
  email_normalized text,
  status text not null default 'pending' check (status in ('pending', 'claimed')),
  claimed_by_user_id uuid references auth.users (id) on delete cascade,
  consented_at timestamptz not null,
  created_at timestamptz not null default now(),
  last_invite_at timestamptz,
  constraint friend_guest_contacts_email_state_check check (
    (status = 'pending' and email is not null and email_normalized is not null and claimed_by_user_id is null)
    or (status = 'claimed' and email is null and email_normalized is null and claimed_by_user_id is not null)
  ),
  unique (owner_user_id, email_normalized)
);
create index friend_guest_contacts_owner_date_idx
  on public.friend_guest_contacts (owner_user_id, created_at desc);
alter table public.friend_guest_contacts enable row level security;
create policy friend_guest_contacts_read_owner
  on public.friend_guest_contacts for select to authenticated using (owner_user_id = auth.uid());
revoke all on table public.friend_guest_contacts from anon, authenticated;

-- A meeting is recorded only when the scanner confirms and the QR owner later confirms.
create table public.friend_encounters (
  id uuid primary key default gen_random_uuid(),
  scanner_user_id uuid references auth.users (id) on delete cascade,
  owner_user_id uuid not null references auth.users (id) on delete cascade,
  guest_contact_id uuid references public.friend_guest_contacts (id) on delete cascade,
  event_type text not null check (event_type in ('plan', 'companion', 'friend')),
  event_id uuid not null,
  status text not null default 'pending' check (status in ('pending', 'confirmed', 'declined')),
  scanner_confirmed_at timestamptz not null default now(),
  owner_confirmed_at timestamptz,
  created_at timestamptz not null default now(),
  constraint friend_encounters_participant_check check (scanner_user_id is not null or guest_contact_id is not null),
  constraint friend_encounters_owner_not_scanner_check check (scanner_user_id is null or scanner_user_id <> owner_user_id),
  constraint friend_encounters_confirmation_check check (
    (status = 'confirmed' and owner_confirmed_at is not null)
    or (status <> 'confirmed' and owner_confirmed_at is null)
  )
);
create unique index friend_encounters_account_event_uidx
  on public.friend_encounters (owner_user_id, scanner_user_id, event_type, event_id)
  where scanner_user_id is not null;
create unique index friend_encounters_guest_event_uidx
  on public.friend_encounters (owner_user_id, guest_contact_id, event_type, event_id)
  where guest_contact_id is not null;
create index friend_encounters_owner_status_idx on public.friend_encounters (owner_user_id, status, created_at desc);
create index friend_encounters_scanner_status_idx on public.friend_encounters (scanner_user_id, status, created_at desc);
alter table public.friend_encounters enable row level security;
create policy friend_encounters_read_participants
  on public.friend_encounters for select to authenticated
  using (owner_user_id = auth.uid() or scanner_user_id = auth.uid());
revoke all on table public.friend_encounters from anon, authenticated;
grant select on public.friend_encounters to authenticated;

-- Friends-only plans are separate from owner-only personal plans and public activities.
create table public.friend_plans (
  id uuid primary key default gen_random_uuid(),
  owner_user_id uuid not null references auth.users (id) on delete cascade,
  title text not null check (char_length(btrim(title)) between 1 and 90),
  starts_at timestamptz not null,
  ends_at timestamptz,
  time_zone text not null default 'UTC' check (char_length(time_zone) <= 80 and public.is_valid_iana_time_zone(time_zone)),
  location text not null default '' check (char_length(location) <= 120),
  latitude double precision,
  longitude double precision,
  description text not null default '' check (char_length(description) <= 500),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint friend_plans_location_coordinates_check check (
    (latitude is null and longitude is null) or
    (latitude is not null and longitude is not null
      and latitude between -90 and 90 and longitude between -180 and 180)
  ),
  constraint friend_plans_end_after_start_check check (ends_at is null or ends_at > starts_at)
);
create index friend_plans_owner_date_idx on public.friend_plans (owner_user_id, starts_at);
create trigger friend_plans_default_end_at
before insert or update of starts_at, ends_at on public.friend_plans
for each row execute function public.default_plan_end_at();
create trigger friend_plans_touch_updated_at
before update on public.friend_plans
for each row execute function public.touch_updated_at();
alter table public.friend_plans enable row level security;

create table public.friend_plan_invitees (
  plan_id uuid not null references public.friend_plans (id) on delete cascade,
  invitee_user_id uuid not null references auth.users (id) on delete cascade,
  invited_at timestamptz not null default now(),
  primary key (plan_id, invitee_user_id)
);
create index friend_plan_invitees_user_idx on public.friend_plan_invitees (invitee_user_id, plan_id);
alter table public.friend_plan_invitees enable row level security;

create table public.friend_plan_rsvps (
  plan_id uuid not null references public.friend_plans (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  response text not null check (response in ('going', 'not_going')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  primary key (plan_id, user_id)
);
create trigger friend_plan_rsvps_touch_updated_at
before update on public.friend_plan_rsvps
for each row execute function public.touch_updated_at();
alter table public.friend_plan_rsvps enable row level security;

create or replace function public.is_friend_plan_owner(target_plan_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.friend_plans as plan
    where plan.id = target_plan_id and plan.owner_user_id = auth.uid()
  );
$$;

create or replace function public.is_friend_plan_invitee(target_plan_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.friend_plans as plan
    join public.friend_plan_invitees as invitee on invitee.plan_id = plan.id
    where plan.id = target_plan_id
      and invitee.invitee_user_id = auth.uid()
      and public.are_friends(plan.owner_user_id, auth.uid())
  );
$$;

create policy friend_plans_read_owner_or_selected_friend
  on public.friend_plans for select to authenticated
  using (owner_user_id = auth.uid() or public.is_friend_plan_invitee(id));
create policy friend_plan_invitees_read_owner_or_current_friend
  on public.friend_plan_invitees for select to authenticated
  using (public.is_friend_plan_owner(plan_id) or (invitee_user_id = auth.uid() and public.is_friend_plan_invitee(plan_id)));
create policy friend_plan_rsvps_read_owner_or_current_friend
  on public.friend_plan_rsvps for select to authenticated
  using (public.is_friend_plan_owner(plan_id) or (user_id = auth.uid() and public.is_friend_plan_invitee(plan_id)));
revoke all on table public.friend_plans, public.friend_plan_invitees, public.friend_plan_rsvps from anon, authenticated;
grant select on public.friend_plans to authenticated;
grant select on public.friend_plan_invitees to authenticated;
grant select on public.friend_plan_rsvps to authenticated;

create or replace function public.create_friend_plan(
  p_title text,
  p_starts_at timestamptz,
  p_ends_at timestamptz,
  p_time_zone text,
  p_location text,
  p_latitude double precision,
  p_longitude double precision,
  p_description text,
  p_invitee_ids uuid[]
)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  new_plan_id uuid;
  requested_ids uuid[] := coalesce(p_invitee_ids, array[]::uuid[]);
begin
  if auth.uid() is null then raise exception 'Authentication required' using errcode = '42501'; end if;
  if p_starts_at is null then raise exception 'Start date and time is required' using errcode = '23502'; end if;
  if cardinality(requested_ids) < 1 or cardinality(requested_ids) > 50 then
    raise exception 'Choose between 1 and 50 friends' using errcode = '22023';
  end if;
  if cardinality(requested_ids) <> (select count(distinct item)::integer from unnest(requested_ids) as item) then
    raise exception 'Duplicate friend selection' using errcode = '22023';
  end if;
  if exists (
    select 1 from unnest(requested_ids) as item
    where item = auth.uid() or not public.are_friends(auth.uid(), item)
  ) then raise exception 'Only your accepted friends can be invited' using errcode = '42501'; end if;

  insert into public.friend_plans (owner_user_id, title, starts_at, ends_at, time_zone, location, latitude, longitude, description)
  values (
    auth.uid(), btrim(p_title), p_starts_at, p_ends_at,
    coalesce(nullif(p_time_zone, ''), 'UTC'), left(coalesce(p_location, ''), 120),
    p_latitude, p_longitude, left(coalesce(p_description, ''), 500)
  ) returning id into new_plan_id;

  insert into public.friend_plan_invitees (plan_id, invitee_user_id)
  select new_plan_id, item from unnest(requested_ids) as item;
  return new_plan_id;
end;
$$;

create or replace function public.update_friend_plan(
  p_plan_id uuid,
  p_title text,
  p_starts_at timestamptz,
  p_ends_at timestamptz,
  p_time_zone text,
  p_location text,
  p_latitude double precision,
  p_longitude double precision,
  p_description text,
  p_invitee_ids uuid[]
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  requested_ids uuid[] := coalesce(p_invitee_ids, array[]::uuid[]);
begin
  if auth.uid() is null then raise exception 'Authentication required' using errcode = '42501'; end if;
  if p_starts_at is null then raise exception 'Start date and time is required' using errcode = '23502'; end if;
  if cardinality(requested_ids) < 1 or cardinality(requested_ids) > 50 then
    raise exception 'Choose between 1 and 50 friends' using errcode = '22023';
  end if;
  if cardinality(requested_ids) <> (select count(distinct item)::integer from unnest(requested_ids) as item) then
    raise exception 'Duplicate friend selection' using errcode = '22023';
  end if;
  if exists (
    select 1 from unnest(requested_ids) as item
    where item = auth.uid() or not public.are_friends(auth.uid(), item)
  ) then raise exception 'Only your accepted friends can be invited' using errcode = '42501'; end if;

  update public.friend_plans set
    title = btrim(p_title), starts_at = p_starts_at, ends_at = p_ends_at,
    time_zone = coalesce(nullif(p_time_zone, ''), 'UTC'), location = left(coalesce(p_location, ''), 120),
    latitude = p_latitude, longitude = p_longitude, description = left(coalesce(p_description, ''), 500)
  where id = p_plan_id and owner_user_id = auth.uid();
  if not found then raise exception 'Plan not found or not owned by you' using errcode = '42501'; end if;

  delete from public.friend_plan_rsvps
  where plan_id = p_plan_id and user_id <> all(requested_ids);
  delete from public.friend_plan_invitees
  where plan_id = p_plan_id and invitee_user_id <> all(requested_ids);
  insert into public.friend_plan_invitees (plan_id, invitee_user_id)
  select p_plan_id, item from unnest(requested_ids) as item
  on conflict (plan_id, invitee_user_id) do nothing;
end;
$$;

create or replace function public.delete_friend_plan(p_plan_id uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if auth.uid() is null then raise exception 'Authentication required' using errcode = '42501'; end if;
  delete from public.friend_plans where id = p_plan_id and owner_user_id = auth.uid();
  if not found then raise exception 'Plan not found or not owned by you' using errcode = '42501'; end if;
  delete from public.friend_encounters
  where event_type = 'friend' and event_id = p_plan_id;
end;
$$;

create or replace function public.respond_to_friend_plan(p_plan_id uuid, p_response text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if auth.uid() is null then raise exception 'Authentication required' using errcode = '42501'; end if;
  if p_response not in ('going', 'not_going') then raise exception 'Invalid response' using errcode = '22023'; end if;
  if not exists (
    select 1 from public.friend_plan_invitees as invitee
    join public.friend_plans as plan on plan.id = invitee.plan_id
    where invitee.plan_id = p_plan_id and invitee.invitee_user_id = auth.uid()
      and public.are_friends(plan.owner_user_id, auth.uid())
  ) then raise exception 'This friends-only plan is not available to you' using errcode = '42501'; end if;
  insert into public.friend_plan_rsvps (plan_id, user_id, response)
  values (p_plan_id, auth.uid(), p_response)
  on conflict (plan_id, user_id) do update set response = excluded.response;
end;
$$;

create or replace function public.list_meetup_options_for_user(p_user_id uuid)
returns table (event_type text, event_id uuid, title text, starts_at timestamptz, ends_at timestamptz, time_zone text)
language sql
stable
security definer
set search_path = ''
as $$
  select 'plan'::text, plan.id, plan.title, plan.starts_at, plan.ends_at, plan.time_zone
  from public.plans as plan
  join public.communities as community on community.id = plan.community_id
  where plan.status = 'published' and community.status = 'active' and community.visibility = 'public'
    and (plan.created_by = p_user_id or exists (
      select 1 from public.rsvps as response where response.plan_id = plan.id and response.user_id = p_user_id
        and response.intent in ('going', 'together')
    ))
    and plan.starts_at - interval '1 hour' <= now()
    and coalesce(plan.ends_at, plan.starts_at + interval '2 hours') + interval '1 hour' >= now()

  union all

  select 'companion'::text, plan.id, plan.title, plan.starts_at, plan.ends_at, plan.time_zone
  from public.companion_plans as plan
  where plan.status = 'published'
    and (plan.created_by = p_user_id or exists (
      select 1 from public.companion_rsvps as response where response.plan_id = plan.id and response.user_id = p_user_id
        and response.intent in ('going', 'together')
    ))
    and plan.starts_at - interval '1 hour' <= now()
    and coalesce(plan.ends_at, plan.starts_at + interval '2 hours') + interval '1 hour' >= now()

  union all

  select 'friend'::text, plan.id, plan.title, plan.starts_at, plan.ends_at, plan.time_zone
  from public.friend_plans as plan
  where (plan.owner_user_id = p_user_id or exists (
      select 1 from public.friend_plan_invitees as invitee
      where invitee.plan_id = plan.id and invitee.invitee_user_id = p_user_id
        and public.are_friends(plan.owner_user_id, p_user_id)
    ))
    and (plan.owner_user_id = p_user_id or exists (
      select 1 from public.friend_plan_rsvps as response
      where response.plan_id = plan.id and response.user_id = p_user_id and response.response = 'going'
    ))
    and plan.starts_at - interval '1 hour' <= now()
    and coalesce(plan.ends_at, plan.starts_at + interval '2 hours') + interval '1 hour' >= now()
  order by starts_at;
$$;

create or replace function public.get_my_meetup_options()
returns table (event_type text, event_id uuid, title text, starts_at timestamptz, ends_at timestamptz, time_zone text)
language sql stable security definer set search_path = ''
as $$ select * from public.list_meetup_options_for_user(auth.uid()); $$;

create or replace function public.get_qr_meetup_options(p_code uuid)
returns table (event_type text, event_id uuid, title text, starts_at timestamptz, ends_at timestamptz, time_zone text)
language sql stable security definer set search_path = ''
as $$
  select options.* from public.friend_qr_codes as qr
  cross join lateral public.list_meetup_options_for_user(qr.user_id) as options
  where qr.code = p_code
    and auth.uid() is not null
    and qr.user_id <> auth.uid()
    and exists (
      select 1 from public.list_meetup_options_for_user(auth.uid()) as scanner_option
      where scanner_option.event_type = options.event_type
        and scanner_option.event_id = options.event_id
    );
$$;

create or replace function public.connect_friend_by_code(p_code uuid, p_event_type text default null, p_event_id uuid default null)
returns table (friend_user_id uuid, display_name text, avatar_url text, encounter_id uuid)
language plpgsql
security definer
set search_path = ''
as $$
declare
  target_user_id uuid;
  new_encounter_id uuid;
begin
  if auth.uid() is null then raise exception 'Authentication required' using errcode = '42501'; end if;
  select qr.user_id into target_user_id from public.friend_qr_codes as qr where qr.code = p_code;
  if target_user_id is null then raise exception 'Friend QR code not found' using errcode = 'P0002'; end if;
  if target_user_id = auth.uid() then raise exception 'You cannot add yourself' using errcode = '22023'; end if;
  insert into public.friendships (user_low, user_high)
  values (least(auth.uid(), target_user_id), greatest(auth.uid(), target_user_id))
  on conflict (user_low, user_high) do nothing;

  if p_event_type is not null or p_event_id is not null then
    if p_event_type is null or p_event_id is null or p_event_type not in ('plan', 'companion', 'friend') then
      raise exception 'Invalid event selection' using errcode = '22023';
    end if;
    if not exists (
      select 1 from public.get_qr_meetup_options(p_code) as option
      where option.event_type = p_event_type and option.event_id = p_event_id
    ) then raise exception 'This event is not available to both people for confirmation' using errcode = '42501'; end if;

    insert into public.friend_encounters (scanner_user_id, owner_user_id, event_type, event_id, status)
    values (auth.uid(), target_user_id, p_event_type, p_event_id, 'pending')
    on conflict (owner_user_id, scanner_user_id, event_type, event_id) where scanner_user_id is not null do nothing
    returning id into new_encounter_id;
    if new_encounter_id is null then
      select encounter.id into new_encounter_id from public.friend_encounters as encounter
      where encounter.owner_user_id = target_user_id and encounter.scanner_user_id = auth.uid()
        and encounter.event_type = p_event_type and encounter.event_id = p_event_id;
    end if;
  end if;

  return query select target.id, target.display_name, target.avatar_url, new_encounter_id
    from public.profiles as target where target.id = target_user_id;
end;
$$;

create or replace function public.record_guest_friend_scan(
  p_code uuid,
  p_display_name text,
  p_email text,
  p_consent boolean,
  p_event_type text default null,
  p_event_id uuid default null
)
returns table (guest_contact_id uuid, should_send_invite boolean)
language plpgsql
security definer
set search_path = ''
as $$
declare
  target_user_id uuid;
  normalized_email text := lower(btrim(coalesce(p_email, '')));
  normalized_name text := left(btrim(coalesce(p_display_name, '')), 80);
  contact_id uuid;
  last_sent timestamptz;
begin
  if auth.uid() is not null then raise exception 'Use the signed-in friend flow' using errcode = '42501'; end if;
  if p_consent is not true then raise exception 'Consent is required' using errcode = '42501'; end if;
  if normalized_name = '' or char_length(normalized_name) > 80 then raise exception 'Enter your name' using errcode = '22023'; end if;
  if char_length(normalized_email) > 254 or normalized_email !~ '^[^[:space:]@]+@[^[:space:]@]+\.[^[:space:]@]+$' then
    raise exception 'Enter a valid email address' using errcode = '22023';
  end if;

  select qr.user_id into target_user_id from public.friend_qr_codes as qr where qr.code = p_code;
  if target_user_id is null then raise exception 'Friend QR code not found' using errcode = 'P0002'; end if;

  if p_event_type is not null or p_event_id is not null then
    if p_event_type is null or p_event_id is null or p_event_type not in ('plan', 'companion') then
      raise exception 'Guests can only reference a public event' using errcode = '22023';
    end if;
    if not exists (
      select 1 from public.list_meetup_options_for_user(target_user_id) as option
      where option.event_type = p_event_type and option.event_id = p_event_id
    ) then raise exception 'This event is outside the confirmation window' using errcode = '42501'; end if;
  end if;

  select contact.id, contact.last_invite_at into contact_id, last_sent
  from public.friend_guest_contacts as contact
  where contact.owner_user_id = target_user_id and contact.email_normalized = normalized_email
  for update;

  if contact_id is null then
    if (select count(*) from public.friend_guest_contacts as contact
        where contact.owner_user_id = target_user_id and contact.created_at > now() - interval '24 hours') >= 10 then
      raise exception 'Too many guest scans. Try again later.' using errcode = 'P0001';
    end if;
    insert into public.friend_guest_contacts (owner_user_id, display_name, email, email_normalized, consented_at, last_invite_at)
    values (target_user_id, normalized_name, normalized_email, normalized_email, now(), now())
    returning id into contact_id;
    last_sent := now();
  else
    if exists (select 1 from public.friend_guest_contacts as contact where contact.id = contact_id and contact.status = 'claimed') then
      raise exception 'This email already has a MeetUGo account. Sign in to connect.' using errcode = 'P0001';
    end if;
    update public.friend_guest_contacts as contact
    set display_name = normalized_name,
        consented_at = now(),
        last_invite_at = case when contact.last_invite_at is null or contact.last_invite_at < now() - interval '15 minutes' then now() else contact.last_invite_at end
    where contact.id = contact_id
    returning contact.last_invite_at into last_sent;
  end if;

  if p_event_id is not null then
    insert into public.friend_encounters (owner_user_id, guest_contact_id, event_type, event_id, status)
    values (target_user_id, contact_id, p_event_type, p_event_id, 'pending')
    on conflict do nothing;
  end if;

  return query select contact_id, last_sent >= now() - interval '1 second';
end;
$$;

create or replace function public.claim_guest_friend_contacts()
returns integer
language plpgsql
security definer
set search_path = ''
as $$
declare
  current_email text;
  contact record;
  claimed integer := 0;
begin
  if auth.uid() is null then raise exception 'Verified sign-in required' using errcode = '42501'; end if;
  select lower(coalesce(account.email, '')) into current_email
  from auth.users as account
  where account.id = auth.uid() and account.email_confirmed_at is not null;
  if coalesce(current_email, '') = '' then raise exception 'Verified sign-in required' using errcode = '42501'; end if;
  for contact in
    select id, owner_user_id from public.friend_guest_contacts
    where status = 'pending' and email_normalized = current_email and owner_user_id <> auth.uid()
    for update
  loop
    insert into public.friendships (user_low, user_high)
    values (least(contact.owner_user_id, auth.uid()), greatest(contact.owner_user_id, auth.uid()))
    on conflict (user_low, user_high) do nothing;
    update public.friend_guest_contacts
      set status = 'claimed', claimed_by_user_id = auth.uid(), email = null, email_normalized = null
      where id = contact.id;
    update public.friend_encounters
      set scanner_user_id = auth.uid()
      where guest_contact_id = contact.id and scanner_user_id is null;
    claimed := claimed + 1;
  end loop;
  return claimed;
end;
$$;

create or replace function public.get_my_guest_friend_contacts()
returns table (id uuid, display_name text, status text, claimed_by_user_id uuid, created_at timestamptz)
language sql stable security definer set search_path = ''
as $$
  select contact.id, contact.display_name, contact.status, contact.claimed_by_user_id, contact.created_at
  from public.friend_guest_contacts as contact
  where contact.owner_user_id = auth.uid()
  order by contact.created_at desc;
$$;

create or replace function public.delete_my_guest_friend_contact(p_contact_id uuid)
returns void
language plpgsql security definer set search_path = ''
as $$
begin
  delete from public.friend_encounters
  where guest_contact_id = p_contact_id and scanner_user_id is null and owner_user_id = auth.uid();
  delete from public.friend_guest_contacts where id = p_contact_id and owner_user_id = auth.uid();
end;
$$;

create or replace function public.get_my_friend_encounters()
returns table (
  id uuid,
  scanner_user_id uuid,
  owner_user_id uuid,
  guest_contact_id uuid,
  other_name text,
  event_type text,
  event_id uuid,
  event_title text,
  event_starts_at timestamptz,
  event_ends_at timestamptz,
  event_time_zone text,
  status text,
  needs_confirmation boolean,
  created_at timestamptz
)
language sql stable security definer set search_path = ''
as $$
  select
    encounter.id,
    encounter.scanner_user_id,
    encounter.owner_user_id,
    encounter.guest_contact_id,
    case when encounter.owner_user_id = auth.uid()
      then coalesce(scanner_profile.display_name, guest.display_name, 'Guest')
      else owner_profile.display_name end as other_name,
    encounter.event_type,
    encounter.event_id,
    case encounter.event_type
      when 'plan' then (select plan.title from public.plans as plan where plan.id = encounter.event_id)
      when 'companion' then (select plan.title from public.companion_plans as plan where plan.id = encounter.event_id)
      when 'friend' then (select plan.title from public.friend_plans as plan where plan.id = encounter.event_id)
    end as event_title,
    case encounter.event_type
      when 'plan' then (select plan.starts_at from public.plans as plan where plan.id = encounter.event_id)
      when 'companion' then (select plan.starts_at from public.companion_plans as plan where plan.id = encounter.event_id)
      when 'friend' then (select plan.starts_at from public.friend_plans as plan where plan.id = encounter.event_id)
    end as event_starts_at,
    case encounter.event_type
      when 'plan' then (select plan.ends_at from public.plans as plan where plan.id = encounter.event_id)
      when 'companion' then (select plan.ends_at from public.companion_plans as plan where plan.id = encounter.event_id)
      when 'friend' then (select plan.ends_at from public.friend_plans as plan where plan.id = encounter.event_id)
    end as event_ends_at,
    case encounter.event_type
      when 'plan' then (select plan.time_zone from public.plans as plan where plan.id = encounter.event_id)
      when 'companion' then (select plan.time_zone from public.companion_plans as plan where plan.id = encounter.event_id)
      when 'friend' then (select plan.time_zone from public.friend_plans as plan where plan.id = encounter.event_id)
    end as event_time_zone,
    encounter.status,
    (encounter.owner_user_id = auth.uid() and encounter.status = 'pending') as needs_confirmation,
    encounter.created_at
  from public.friend_encounters as encounter
  left join public.profiles as scanner_profile on scanner_profile.id = encounter.scanner_user_id
  left join public.profiles as owner_profile on owner_profile.id = encounter.owner_user_id
  left join public.friend_guest_contacts as guest on guest.id = encounter.guest_contact_id
  where auth.uid() is not null and (encounter.owner_user_id = auth.uid() or encounter.scanner_user_id = auth.uid())
  order by encounter.created_at desc;
$$;

create or replace function public.resolve_friend_encounter(p_encounter_id uuid, p_decision text)
returns void
language plpgsql security definer set search_path = ''
as $$
begin
  if auth.uid() is null then raise exception 'Authentication required' using errcode = '42501'; end if;
  if p_decision not in ('confirm', 'decline') then raise exception 'Invalid decision' using errcode = '22023'; end if;
  update public.friend_encounters
  set status = case when p_decision = 'confirm' then 'confirmed' else 'declined' end,
      owner_confirmed_at = case when p_decision = 'confirm' then now() else null end
  where id = p_encounter_id and owner_user_id = auth.uid() and status = 'pending';
  if not found then raise exception 'Pending encounter not found' using errcode = 'P0002'; end if;
end;
$$;

-- Invitee lists and responses are returned only to the plan owner or selected friend via RLS.
create or replace function public.get_friend_plan_invitees(p_plan_id uuid)
returns table (user_id uuid, display_name text, avatar_url text, response text)
language sql stable security definer set search_path = ''
as $$
  select invitee.invitee_user_id, profile.display_name, profile.avatar_url, response.response
  from public.friend_plan_invitees as invitee
  join public.friend_plans as plan on plan.id = invitee.plan_id
  join public.profiles as profile on profile.id = invitee.invitee_user_id
  left join public.friend_plan_rsvps as response
    on response.plan_id = invitee.plan_id and response.user_id = invitee.invitee_user_id
  where invitee.plan_id = p_plan_id and (plan.owner_user_id = auth.uid() or invitee.invitee_user_id = auth.uid())
    and public.are_friends(plan.owner_user_id, invitee.invitee_user_id)
  order by lower(profile.display_name), profile.id;
$$;

-- Keep all RPC access explicit; no client may read guest email directly.
revoke all on function public.are_friends(uuid, uuid) from public, anon, authenticated;
revoke all on function public.is_friend_plan_owner(uuid) from public, anon, authenticated;
revoke all on function public.is_friend_plan_invitee(uuid) from public, anon, authenticated;
revoke all on function public.get_my_friend_qr_code() from public, anon, authenticated;
revoke all on function public.lookup_friend_qr_code(uuid) from public, anon, authenticated;
revoke all on function public.get_my_friends() from public, anon, authenticated;
revoke all on function public.get_my_guest_friend_contacts() from public, anon, authenticated;
revoke all on function public.delete_my_guest_friend_contact(uuid) from public, anon, authenticated;
revoke all on function public.get_my_friend_encounters() from public, anon, authenticated;
revoke all on function public.resolve_friend_encounter(uuid, text) from public, anon, authenticated;
revoke all on function public.list_meetup_options_for_user(uuid) from public, anon, authenticated;
revoke all on function public.get_my_meetup_options() from public, anon, authenticated;
revoke all on function public.get_qr_meetup_options(uuid) from public, anon, authenticated;
revoke all on function public.connect_friend_by_code(uuid, text, uuid) from public, anon, authenticated;
revoke all on function public.record_guest_friend_scan(uuid, text, text, boolean, text, uuid) from public, anon, authenticated;
revoke all on function public.claim_guest_friend_contacts() from public, anon, authenticated;
revoke all on function public.create_friend_plan(text, timestamptz, timestamptz, text, text, double precision, double precision, text, uuid[]) from public, anon, authenticated;
revoke all on function public.update_friend_plan(uuid, text, timestamptz, timestamptz, text, text, double precision, double precision, text, uuid[]) from public, anon, authenticated;
revoke all on function public.delete_friend_plan(uuid) from public, anon, authenticated;
revoke all on function public.respond_to_friend_plan(uuid, text) from public, anon, authenticated;
revoke all on function public.get_friend_plan_invitees(uuid) from public, anon, authenticated;

grant execute on function public.is_friend_plan_owner(uuid) to authenticated;
grant execute on function public.is_friend_plan_invitee(uuid) to authenticated;
grant execute on function public.get_my_friend_qr_code() to authenticated;
grant execute on function public.lookup_friend_qr_code(uuid) to anon, authenticated;
grant execute on function public.get_my_friends() to authenticated;
grant execute on function public.get_my_guest_friend_contacts() to authenticated;
grant execute on function public.delete_my_guest_friend_contact(uuid) to authenticated;
grant execute on function public.get_my_friend_encounters() to authenticated;
grant execute on function public.resolve_friend_encounter(uuid, text) to authenticated;
grant execute on function public.get_my_meetup_options() to authenticated;
grant execute on function public.get_qr_meetup_options(uuid) to authenticated;
grant execute on function public.connect_friend_by_code(uuid, text, uuid) to authenticated;
grant execute on function public.record_guest_friend_scan(uuid, text, text, boolean, text, uuid) to anon;
grant execute on function public.claim_guest_friend_contacts() to authenticated;
grant execute on function public.create_friend_plan(text, timestamptz, timestamptz, text, text, double precision, double precision, text, uuid[]) to authenticated;
grant execute on function public.update_friend_plan(uuid, text, timestamptz, timestamptz, text, text, double precision, double precision, text, uuid[]) to authenticated;
grant execute on function public.delete_friend_plan(uuid) to authenticated;
grant execute on function public.respond_to_friend_plan(uuid, text) to authenticated;
grant execute on function public.get_friend_plan_invitees(uuid) to authenticated;

notify pgrst, 'reload schema';
