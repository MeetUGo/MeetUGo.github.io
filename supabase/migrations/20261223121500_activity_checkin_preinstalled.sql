-- Activity attendance is recorded by an organizer scanning a participant's QR.
-- Social check-in is a separate friend feature and never uses Organizer Tools.

alter table public.marketplace_tools
  drop constraint if exists marketplace_tools_tool_kind_check;
alter table public.marketplace_tools
  add constraint marketplace_tools_tool_kind_check
  check (tool_kind in ('native_poll', 'native_checkin', 'catalog_only'));

insert into public.marketplace_tools (
  slug, name, summary, category, tool_kind, pricing_model, price_amount,
  currency, publisher_name, is_platform, status
) values (
  'activity-check-in',
  'Activity check-in',
  'A built-in attendance register. Organizers scan participant QR codes; no installation is required.',
  'engagement',
  'native_checkin',
  'free',
  0,
  'USD',
  'MeetUGo',
  true,
  'published'
) on conflict (slug) do update
set name = excluded.name,
    summary = excluded.summary,
    category = excluded.category,
    tool_kind = excluded.tool_kind,
    pricing_model = excluded.pricing_model,
    price_amount = excluded.price_amount,
    currency = excluded.currency,
    publisher_name = excluded.publisher_name,
    publisher_user_id = null,
    is_platform = true,
    status = 'published';

-- Existing and future communities receive the built-in organizer attendance tool.
insert into public.community_tool_installations (community_id, tool_id, installed_by)
select community.id, tool.id, community.created_by
from public.communities as community
cross join public.marketplace_tools as tool
where tool.slug = 'activity-check-in'
on conflict (community_id, tool_id) do nothing;

create or replace function public.preinstall_activity_checkin_for_community()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  checkin_tool_id uuid;
begin
  select tool.id into checkin_tool_id
  from public.marketplace_tools as tool
  where tool.slug = 'activity-check-in'
    and tool.status = 'published'
    and tool.tool_kind = 'native_checkin';

  if checkin_tool_id is not null then
    insert into public.community_tool_installations (community_id, tool_id, installed_by)
    values (new.id, checkin_tool_id, new.created_by)
    on conflict (community_id, tool_id) do nothing;
  end if;
  return new;
end;
$$;

revoke all on function public.preinstall_activity_checkin_for_community() from public, anon, authenticated;
drop trigger if exists communities_preinstall_activity_checkin on public.communities;
create trigger communities_preinstall_activity_checkin
after insert on public.communities
for each row execute function public.preinstall_activity_checkin_for_community();

create table public.activity_checkin_sessions (
  plan_id uuid primary key references public.plans (id) on delete cascade,
  is_open boolean not null default false,
  opened_by uuid references auth.users (id) on delete set null,
  opened_at timestamptz not null default now(),
  closed_at timestamptz,
  constraint activity_checkin_session_state check (
    (is_open and closed_at is null)
    or (not is_open and closed_at is not null)
  )
);

create table public.activity_checkins (
  plan_id uuid not null references public.plans (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  checked_in_by uuid references auth.users (id) on delete set null,
  checked_in_at timestamptz not null default now(),
  primary key (plan_id, user_id)
);

create index activity_checkins_user_history_idx
  on public.activity_checkins (user_id, checked_in_at desc);

-- One social check-in represents a pair of accepted friends who checked in together.
-- This is separate from activity attendance and from the older meetup-confirmation log.
create table public.social_activity_checkins (
  id uuid primary key default gen_random_uuid(),
  event_type text not null check (event_type in ('plan', 'companion', 'friend')),
  event_id uuid not null,
  user_low uuid not null references auth.users (id) on delete cascade,
  user_high uuid not null references auth.users (id) on delete cascade,
  checked_in_by uuid not null references auth.users (id) on delete cascade,
  checked_in_at timestamptz not null default now(),
  constraint social_activity_checkins_pair_check check (user_low < user_high),
  constraint social_activity_checkins_scanner_check check (checked_in_by in (user_low, user_high)),
  unique (event_type, event_id, user_low, user_high)
);

create index social_activity_checkins_user_history_idx
  on public.social_activity_checkins (user_low, user_high, checked_in_at desc);

alter table public.activity_checkin_sessions enable row level security;
alter table public.activity_checkins enable row level security;
alter table public.social_activity_checkins enable row level security;

create policy activity_checkin_sessions_read_manager
  on public.activity_checkin_sessions for select to authenticated
  using (
    exists (
      select 1
      from public.plans as plan
      where plan.id = activity_checkin_sessions.plan_id
        and public.can_manage_community(plan.community_id)
    )
  );

create policy activity_checkins_read_self_or_manager
  on public.activity_checkins for select to authenticated
  using (
    user_id = auth.uid()
    or exists (
      select 1
      from public.plans as plan
      where plan.id = activity_checkins.plan_id
        and public.can_manage_community(plan.community_id)
    )
  );

create policy social_activity_checkins_read_participants
  on public.social_activity_checkins for select to authenticated
  using (auth.uid() in (user_low, user_high));

-- All writes and attendance details flow through scoped RPCs; browser roles get no
-- direct table grants, even when an RLS policy would allow a read.
revoke all on table public.activity_checkin_sessions,
  public.activity_checkins,
  public.social_activity_checkins
from public, anon, authenticated;

create or replace function public.open_activity_checkin(p_plan_id uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  selected_community_id uuid;
  selected_community_status text;
begin
  if auth.uid() is null then
    raise exception 'Authentication required' using errcode = '42501';
  end if;
  select plan.community_id, community.status
    into selected_community_id, selected_community_status
  from public.plans as plan
  join public.communities as community on community.id = plan.community_id
  where plan.id = p_plan_id and plan.status = 'published';
  if selected_community_id is null or selected_community_status <> 'active' then
    raise exception 'Published community activity not found' using errcode = 'P0002';
  end if;
  if not public.can_manage_community(selected_community_id) then
    raise exception 'Organizer permission required' using errcode = '42501';
  end if;
  if not exists (
    select 1
    from public.community_tool_installations as installation
    join public.marketplace_tools as tool on tool.id = installation.tool_id
    where installation.community_id = selected_community_id
      and tool.slug = 'activity-check-in'
      and tool.status = 'published'
      and tool.tool_kind = 'native_checkin'
  ) then
    raise exception 'The built-in check-in tool is unavailable for this community' using errcode = '55000';
  end if;

  insert into public.activity_checkin_sessions (
    plan_id, is_open, opened_by, opened_at, closed_at
  ) values (
    p_plan_id, true, auth.uid(), now(), null
  )
  on conflict (plan_id) do update
  set is_open = true,
      opened_by = excluded.opened_by,
      opened_at = excluded.opened_at,
      closed_at = null;
end;
$$;

create or replace function public.close_activity_checkin(p_plan_id uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  selected_community_id uuid;
begin
  if auth.uid() is null then
    raise exception 'Authentication required' using errcode = '42501';
  end if;
  select plan.community_id into selected_community_id
  from public.plans as plan
  join public.communities as community on community.id = plan.community_id
  where plan.id = p_plan_id
    and plan.status = 'published'
    and community.status = 'active';
  if selected_community_id is null or not public.can_manage_community(selected_community_id) then
    raise exception 'Organizer permission required' using errcode = '42501';
  end if;
  update public.activity_checkin_sessions
  set is_open = false,
      closed_at = now()
  where plan_id = p_plan_id and is_open;
end;
$$;

create or replace function public.get_activity_checkin_status(p_plan_id uuid)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  selected_community_id uuid;
  selected_community_status text;
  can_manage boolean;
  is_member boolean;
  session_row public.activity_checkin_sessions%rowtype;
  viewer_checked_in_at timestamptz;
  attendee_count bigint := 0;
  attendee_rows jsonb := '[]'::jsonb;
begin
  if auth.uid() is null then
    raise exception 'Authentication required' using errcode = '42501';
  end if;
  select plan.community_id, community.status
    into selected_community_id, selected_community_status
  from public.plans as plan
  join public.communities as community on community.id = plan.community_id
  where plan.id = p_plan_id and plan.status = 'published';
  if selected_community_id is null or selected_community_status <> 'active' then
    raise exception 'Published community activity not found' using errcode = 'P0002';
  end if;

  can_manage := public.can_manage_community(selected_community_id);
  select exists (
    select 1 from public.community_members as member
    where member.community_id = selected_community_id and member.user_id = auth.uid()
  ) into is_member;
  if not can_manage and not is_member then
    raise exception 'Community membership required' using errcode = '42501';
  end if;

  select session.* into session_row
  from public.activity_checkin_sessions as session
  where session.plan_id = p_plan_id;
  select checkin.checked_in_at into viewer_checked_in_at
  from public.activity_checkins as checkin
  where checkin.plan_id = p_plan_id and checkin.user_id = auth.uid();

  if can_manage then
    select count(*), coalesce(jsonb_agg(
      jsonb_build_object(
        'user_id', checkin.user_id,
        'display_name', coalesce(profile.display_name, 'MeetUGo member'),
        'checked_in_at', checkin.checked_in_at
      ) order by checkin.checked_in_at asc
    ), '[]'::jsonb)
    into attendee_count, attendee_rows
    from public.activity_checkins as checkin
    left join public.profiles as profile on profile.id = checkin.user_id
    where checkin.plan_id = p_plan_id;
  end if;

  return jsonb_build_object(
    'plan_id', p_plan_id,
    'can_manage', can_manage,
    'is_open', coalesce(session_row.is_open, false),
    'opened_at', session_row.opened_at,
    'closed_at', session_row.closed_at,
    'has_checked_in', viewer_checked_in_at is not null,
    'checked_in_at', viewer_checked_in_at,
    'attendee_count', case when can_manage then attendee_count else null end,
    'attendees', case when can_manage then attendee_rows else '[]'::jsonb end
  );
end;
$$;

create or replace function public.check_in_activity_attendee(
  p_plan_id uuid,
  p_participant_code uuid
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  selected_community_id uuid;
  selected_community_status text;
  participant_user_id uuid;
  participant_name text;
  session_open boolean;
  inserted_rows integer;
  saved_checkin_at timestamptz;
begin
  if auth.uid() is null then
    raise exception 'Authentication required' using errcode = '42501';
  end if;
  if p_participant_code is null then
    raise exception 'A participant QR code is required' using errcode = '22023';
  end if;

  select plan.community_id, community.status
    into selected_community_id, selected_community_status
  from public.plans as plan
  join public.communities as community on community.id = plan.community_id
  where plan.id = p_plan_id and plan.status = 'published';
  if selected_community_id is null or selected_community_status <> 'active' then
    raise exception 'Published community activity not found' using errcode = 'P0002';
  end if;
  if not public.can_manage_community(selected_community_id) then
    raise exception 'Organizer permission required' using errcode = '42501';
  end if;
  if not exists (
    select 1
    from public.community_tool_installations as installation
    join public.marketplace_tools as tool on tool.id = installation.tool_id
    where installation.community_id = selected_community_id
      and tool.slug = 'activity-check-in'
      and tool.status = 'published'
      and tool.tool_kind = 'native_checkin'
  ) then
    raise exception 'The built-in check-in tool is unavailable for this community' using errcode = '55000';
  end if;

  select qr.user_id into participant_user_id
  from public.friend_qr_codes as qr
  where qr.code = p_participant_code;
  if participant_user_id is null then
    raise exception 'Participant QR code not found' using errcode = 'P0002';
  end if;
  if participant_user_id = auth.uid() then
    raise exception 'Organizers cannot check themselves in' using errcode = '42501';
  end if;
  if not exists (
    select 1 from public.community_members as member
    where member.community_id = selected_community_id and member.user_id = participant_user_id
  ) then
    raise exception 'Participant must belong to this community' using errcode = '42501';
  end if;

  select session.is_open into session_open
  from public.activity_checkin_sessions as session
  where session.plan_id = p_plan_id
  for share;
  if not found or not coalesce(session_open, false) then
    raise exception 'Activity check-in is closed' using errcode = '55000';
  end if;

  insert into public.activity_checkins (plan_id, user_id, checked_in_by)
  values (p_plan_id, participant_user_id, auth.uid())
  on conflict (plan_id, user_id) do nothing;
  get diagnostics inserted_rows = row_count;
  select profile.display_name, checkin.checked_in_at
    into participant_name, saved_checkin_at
  from public.activity_checkins as checkin
  left join public.profiles as profile on profile.id = checkin.user_id
  where checkin.plan_id = p_plan_id and checkin.user_id = participant_user_id;

  return jsonb_build_object(
    'plan_id', p_plan_id,
    'user_id', participant_user_id,
    'display_name', coalesce(participant_name, 'MeetUGo member'),
    'checked_in_at', saved_checkin_at,
    'already_checked_in', inserted_rows = 0
  );
end;
$$;

create or replace function public.remove_activity_checkin(p_plan_id uuid, p_user_id uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  selected_community_id uuid;
begin
  if auth.uid() is null then
    raise exception 'Authentication required' using errcode = '42501';
  end if;
  select plan.community_id into selected_community_id
  from public.plans as plan
  join public.communities as community on community.id = plan.community_id
  where plan.id = p_plan_id
    and plan.status = 'published'
    and community.status = 'active';
  if selected_community_id is null or not public.can_manage_community(selected_community_id) then
    raise exception 'Organizer permission required' using errcode = '42501';
  end if;
  delete from public.activity_checkins
  where plan_id = p_plan_id and user_id = p_user_id;
end;
$$;

create or replace function public.record_social_activity_checkin(
  p_code uuid,
  p_event_type text,
  p_event_id uuid
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  target_user_id uuid;
  user_low_id uuid;
  user_high_id uuid;
  inserted_rows integer;
  saved_checkin_at timestamptz;
begin
  if auth.uid() is null then
    raise exception 'Authentication required' using errcode = '42501';
  end if;
  if p_code is null then
    raise exception 'A friend QR code is required' using errcode = '22023';
  end if;
  if p_event_type is null or p_event_type not in ('plan', 'companion', 'friend') or p_event_id is null then
    raise exception 'A valid event is required' using errcode = '22023';
  end if;

  select qr.user_id into target_user_id
  from public.friend_qr_codes as qr
  where qr.code = p_code;
  if target_user_id is null then
    raise exception 'Friend QR code not found' using errcode = 'P0002';
  end if;
  if target_user_id = auth.uid() then
    raise exception 'You cannot check in with yourself' using errcode = '22023';
  end if;
  if not public.are_friends(auth.uid(), target_user_id) then
    raise exception 'You must be friends before checking in together' using errcode = '42501';
  end if;
  if not exists (
    select 1 from public.get_qr_meetup_options(p_code) as option
    where option.event_type = p_event_type and option.event_id = p_event_id
  ) then
    raise exception 'This event is not available to both people for check-in' using errcode = '42501';
  end if;

  user_low_id := least(auth.uid(), target_user_id);
  user_high_id := greatest(auth.uid(), target_user_id);
  insert into public.social_activity_checkins (
    event_type, event_id, user_low, user_high, checked_in_by
  ) values (
    p_event_type, p_event_id, user_low_id, user_high_id, auth.uid()
  )
  on conflict (event_type, event_id, user_low, user_high) do nothing;
  get diagnostics inserted_rows = row_count;
  select checkin.checked_in_at into saved_checkin_at
  from public.social_activity_checkins as checkin
  where checkin.event_type = p_event_type
    and checkin.event_id = p_event_id
    and checkin.user_low = user_low_id
    and checkin.user_high = user_high_id;

  return jsonb_build_object(
    'event_type', p_event_type,
    'event_id', p_event_id,
    'checked_in_at', saved_checkin_at,
    'already_checked_in', inserted_rows = 0
  );
end;
$$;

revoke all on function public.open_activity_checkin(uuid) from public, anon, authenticated;
revoke all on function public.close_activity_checkin(uuid) from public, anon, authenticated;
revoke all on function public.get_activity_checkin_status(uuid) from public, anon, authenticated;
revoke all on function public.check_in_activity_attendee(uuid, uuid) from public, anon, authenticated;
revoke all on function public.remove_activity_checkin(uuid, uuid) from public, anon, authenticated;
revoke all on function public.record_social_activity_checkin(uuid, text, uuid) from public, anon, authenticated;

grant execute on function public.open_activity_checkin(uuid) to authenticated;
grant execute on function public.close_activity_checkin(uuid) to authenticated;
grant execute on function public.get_activity_checkin_status(uuid) to authenticated;
grant execute on function public.check_in_activity_attendee(uuid, uuid) to authenticated;
grant execute on function public.remove_activity_checkin(uuid, uuid) to authenticated;
grant execute on function public.record_social_activity_checkin(uuid, text, uuid) to authenticated;

notify pgrst, 'reload schema';
