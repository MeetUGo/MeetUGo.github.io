-- Friend QR scans and claimed guest sign-ups create pending requests. Only the recipient can accept them.

create table public.friend_requests (
  id uuid primary key default gen_random_uuid(),
  user_low uuid not null references auth.users (id) on delete cascade,
  user_high uuid not null references auth.users (id) on delete cascade,
  requested_by uuid not null references auth.users (id) on delete cascade,
  status text not null default 'pending' check (status in ('pending', 'accepted', 'declined')),
  created_at timestamptz not null default now(),
  reviewed_at timestamptz,
  constraint friend_requests_distinct_users_check check (user_low < user_high),
  constraint friend_requests_requester_is_participant_check check (requested_by in (user_low, user_high)),
  constraint friend_requests_reviewed_state_check check (
    (status = 'pending' and reviewed_at is null)
    or (status in ('accepted', 'declined') and reviewed_at is not null)
  ),
  unique (user_low, user_high)
);
create index friend_requests_user_low_pending_idx
  on public.friend_requests (user_low, created_at desc)
  where status = 'pending';
create index friend_requests_user_high_pending_idx
  on public.friend_requests (user_high, created_at desc)
  where status = 'pending';
alter table public.friend_requests enable row level security;
create policy friend_requests_read_participants
  on public.friend_requests for select to authenticated
  using (auth.uid() in (user_low, user_high));
revoke all on table public.friend_requests from public, anon, authenticated;
grant select on public.friend_requests to authenticated;

create or replace function public.get_my_friend_requests()
returns table (
  request_id uuid,
  other_user_id uuid,
  other_name text,
  avatar_url text,
  request_direction text,
  created_at timestamptz
)
language sql
stable
security definer
set search_path = ''
as $$
  select request.id,
    case when request.requested_by = auth.uid() then
      case when request.user_low = auth.uid() then request.user_high else request.user_low end
    else request.requested_by end,
    profile.display_name,
    profile.avatar_url,
    case when request.requested_by = auth.uid() then 'outgoing'::text else 'incoming'::text end,
    request.created_at
  from public.friend_requests as request
  join public.profiles as profile
    on profile.id = case when request.requested_by = auth.uid() then
      case when request.user_low = auth.uid() then request.user_high else request.user_low end
    else request.requested_by end
  where auth.uid() is not null
    and auth.uid() in (request.user_low, request.user_high)
    and request.status = 'pending'
  order by request.created_at desc, request.id;
$$;

create or replace function public.review_friend_request(p_request_id uuid, p_decision text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  friend_request public.friend_requests%rowtype;
begin
  if auth.uid() is null then raise exception 'Authentication required' using errcode = '42501'; end if;
  if p_decision is null or p_decision not in ('accept', 'decline') then raise exception 'Invalid friend request decision' using errcode = '22023'; end if;

  select * into friend_request
  from public.friend_requests as request
  where request.id = p_request_id
  for update;
  if not found or friend_request.status <> 'pending'
    or auth.uid() = friend_request.requested_by
    or auth.uid() <> (case when friend_request.requested_by = friend_request.user_low then friend_request.user_high else friend_request.user_low end) then
    raise exception 'Friend request is not available' using errcode = '42501';
  end if;

  if p_decision = 'accept' then
    insert into public.friendships (user_low, user_high)
    values (friend_request.user_low, friend_request.user_high)
    on conflict (user_low, user_high) do nothing;
    update public.friend_requests as request
    set status = 'accepted', reviewed_at = now()
    where request.id = friend_request.id;
  else
    update public.friend_requests as request
    set status = 'declined', reviewed_at = now()
    where request.id = friend_request.id;
  end if;
end;
$$;

-- Keep legacy accepted friendships intact; new QR scans now wait for recipient approval.
drop function public.connect_friend_by_code(uuid, text, uuid);
create function public.connect_friend_by_code(p_code uuid, p_event_type text default null, p_event_id uuid default null)
returns table (friend_user_id uuid, display_name text, avatar_url text, encounter_id uuid, request_status text)
language plpgsql
security definer
set search_path = ''
as $$
declare
  target_user_id uuid;
  pair_low uuid;
  pair_high uuid;
  existing_status text;
  existing_requester uuid;
  request_status_value text;
  new_encounter_id uuid;
begin
  if auth.uid() is null then raise exception 'Authentication required' using errcode = '42501'; end if;
  select qr.user_id into target_user_id from public.friend_qr_codes as qr where qr.code = p_code;
  if target_user_id is null then raise exception 'Friend QR code not found' using errcode = 'P0002'; end if;
  if target_user_id = auth.uid() then raise exception 'You cannot add yourself' using errcode = '22023'; end if;

  pair_low := least(auth.uid(), target_user_id);
  pair_high := greatest(auth.uid(), target_user_id);
  if public.are_friends(auth.uid(), target_user_id) then
    request_status_value := 'already_friends';
  else
    select request.status, request.requested_by
      into existing_status, existing_requester
    from public.friend_requests as request
    where request.user_low = pair_low and request.user_high = pair_high
    for update;

    if not found then
      insert into public.friend_requests (user_low, user_high, requested_by)
      values (pair_low, pair_high, auth.uid())
      on conflict (user_low, user_high) do nothing;
      if found then
        request_status_value := 'pending_outgoing';
      else
        select request.status, request.requested_by
          into existing_status, existing_requester
        from public.friend_requests as request
        where request.user_low = pair_low and request.user_high = pair_high
        for update;
      end if;
    end if;

    if request_status_value is null and existing_status = 'declined' then
      update public.friend_requests as request
      set requested_by = auth.uid(), status = 'pending', created_at = now(), reviewed_at = null
      where request.user_low = pair_low and request.user_high = pair_high and request.status = 'declined'
      returning request.status, request.requested_by into existing_status, existing_requester;
      if found then request_status_value := 'pending_outgoing'; end if;
    end if;

    if request_status_value is null then
      if existing_status = 'pending' then
        request_status_value := case when existing_requester = auth.uid() then 'pending_outgoing' else 'pending_incoming' end;
      elsif existing_status = 'accepted' then
        request_status_value := 'already_friends';
      else
        raise exception 'Friend request could not be created' using errcode = 'P0001';
      end if;
    end if;
  end if;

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

  return query select target.id, target.display_name, target.avatar_url, new_encounter_id, request_status_value
    from public.profiles as target where target.id = target_user_id;
end;
$$;

-- Claiming a guest invitation verifies identity but does not bypass the QR owner's approval.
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
    if not public.are_friends(contact.owner_user_id, auth.uid()) then
      insert into public.friend_requests (user_low, user_high, requested_by)
      values (least(contact.owner_user_id, auth.uid()), greatest(contact.owner_user_id, auth.uid()), auth.uid())
      on conflict (user_low, user_high) do nothing;
    end if;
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

revoke all on function public.get_my_friend_requests() from public, anon, authenticated;
revoke all on function public.review_friend_request(uuid, text) from public, anon, authenticated;
revoke all on function public.connect_friend_by_code(uuid, text, uuid) from public, anon, authenticated;
revoke all on function public.claim_guest_friend_contacts() from public, anon, authenticated;
grant execute on function public.get_my_friend_requests() to authenticated;
grant execute on function public.review_friend_request(uuid, text) to authenticated;
grant execute on function public.connect_friend_by_code(uuid, text, uuid) to authenticated;
grant execute on function public.claim_guest_friend_contacts() to authenticated;
