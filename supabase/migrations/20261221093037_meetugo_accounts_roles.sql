-- MeetUGo Alpha: authenticated profiles, community roles, shared plans and private RSVPs.
-- Client-visible data access is protected by Row Level Security; the service-role key is never used here.

create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  display_name text not null default 'MeetUGo member' check (char_length(display_name) between 1 and 80),
  avatar_url text,
  locale text not null default 'en' check (locale in ('en', 'zh', 'vi')),
  role text not null default 'member' check (role in ('member', 'organizer', 'admin')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.communities (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(btrim(name)) between 1 and 80),
  city text not null default '' check (char_length(city) <= 80),
  topic text not null default '' check (char_length(topic) <= 80),
  description text not null default '' check (char_length(description) <= 500),
  visibility text not null default 'public' check (visibility in ('public', 'private')),
  status text not null default 'active' check (status in ('active', 'archived')),
  created_by uuid not null references auth.users (id) on delete cascade,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.community_members (
  community_id uuid not null references public.communities (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  role text not null default 'member' check (role in ('member', 'organizer')),
  joined_at timestamptz not null default now(),
  primary key (community_id, user_id)
);

create table public.plans (
  id uuid primary key default gen_random_uuid(),
  community_id uuid not null references public.communities (id) on delete cascade,
  title text not null check (char_length(btrim(title)) between 1 and 90),
  starts_at timestamptz,
  location text not null default '' check (char_length(location) <= 120),
  description text not null default '' check (char_length(description) <= 500),
  source_url text check (source_url is null or (char_length(source_url) <= 2000 and source_url ~* '^https?://')),
  status text not null default 'published' check (status in ('published', 'archived')),
  created_by uuid not null references auth.users (id) on delete cascade,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.rsvps (
  id uuid primary key default gen_random_uuid(),
  plan_id uuid not null references public.plans (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  intent text not null check (intent in ('going', 'together')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (plan_id, user_id)
);

create table public.organizer_requests (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  message text not null default '' check (char_length(message) <= 1000),
  status text not null default 'pending' check (status in ('pending', 'approved', 'declined')),
  reviewed_by uuid references auth.users (id) on delete set null,
  reviewed_at timestamptz,
  created_at timestamptz not null default now()
);

create index communities_public_recent_idx on public.communities (visibility, status, created_at desc);
create index community_members_user_idx on public.community_members (user_id, community_id);
create index plans_community_date_idx on public.plans (community_id, status, starts_at);
create index rsvps_plan_intent_idx on public.rsvps (plan_id, intent);
create index organizer_requests_status_created_idx on public.organizer_requests (status, created_at desc);
create unique index organizer_requests_one_pending_per_user_idx
  on public.organizer_requests (user_id) where status = 'pending';

create or replace function public.touch_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

create trigger profiles_touch_updated_at
before update on public.profiles
for each row execute function public.touch_updated_at();
create trigger communities_touch_updated_at
before update on public.communities
for each row execute function public.touch_updated_at();
create trigger plans_touch_updated_at
before update on public.plans
for each row execute function public.touch_updated_at();
create trigger rsvps_touch_updated_at
before update on public.rsvps
for each row execute function public.touch_updated_at();

create or replace function public.handle_new_meetugo_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  requested_locale text := new.raw_user_meta_data ->> 'locale';
  requested_name text := nullif(btrim(new.raw_user_meta_data ->> 'display_name'), '');
begin
  insert into public.profiles (id, display_name, locale)
  values (
    new.id,
    left(coalesce(requested_name, nullif(split_part(coalesce(new.email, ''), '@', 1), ''), 'MeetUGo member'), 80),
    case when requested_locale in ('en', 'zh', 'vi') then requested_locale else 'en' end
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

create trigger on_auth_user_created_meetugo_profile
after insert on auth.users
for each row execute function public.handle_new_meetugo_user();

-- Backfill is safe for accounts that existed before this migration.
insert into public.profiles (id, display_name, locale)
select
  u.id,
  left(coalesce(nullif(btrim(u.raw_user_meta_data ->> 'display_name'), ''), nullif(split_part(coalesce(u.email, ''), '@', 1), ''), 'MeetUGo member'), 80),
  case when u.raw_user_meta_data ->> 'locale' in ('en', 'zh', 'vi') then u.raw_user_meta_data ->> 'locale' else 'en' end
from auth.users as u
on conflict (id) do nothing;

create or replace function public.current_account_role()
returns text
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce(
    (select p.role from public.profiles as p where p.id = auth.uid()),
    'member'
  );
$$;

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select public.current_account_role() = 'admin';
$$;

create or replace function public.is_community_member(target_community_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.community_members as cm
    where cm.community_id = target_community_id and cm.user_id = auth.uid()
  );
$$;

create or replace function public.can_manage_community(target_community_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select
    public.is_admin()
    or (
      public.current_account_role() = 'organizer'
      and exists (
        select 1 from public.communities as c
        where c.id = target_community_id and c.created_by = auth.uid()
      )
    )
    or (
      public.current_account_role() in ('organizer', 'admin')
      and exists (
        select 1 from public.community_members as cm
        where cm.community_id = target_community_id
          and cm.user_id = auth.uid()
          and cm.role = 'organizer'
      )
    );
$$;

create or replace function public.add_community_creator_as_organizer()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.community_members (community_id, user_id, role)
  values (new.id, new.created_by, 'organizer')
  on conflict (community_id, user_id) do nothing;
  return new;
end;
$$;

create trigger add_creator_to_new_community
after insert on public.communities
for each row execute function public.add_community_creator_as_organizer();

create or replace function public.request_organizer_access(request_message text default '')
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  new_request_id uuid;
begin
  if auth.uid() is null then
    raise exception 'Authentication required' using errcode = '42501';
  end if;
  if public.current_account_role() <> 'member' then
    raise exception 'Only member accounts can request organizer access' using errcode = '42501';
  end if;

  insert into public.organizer_requests (user_id, message)
  values (auth.uid(), left(coalesce(btrim(request_message), ''), 1000))
  returning id into new_request_id;
  return new_request_id;
end;
$$;

create or replace function public.review_organizer_request(request_id uuid, decision text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  requester_id uuid;
  request_status text;
begin
  if not public.is_admin() then
    raise exception 'Administrator permission required' using errcode = '42501';
  end if;
  if decision not in ('approved', 'declined') then
    raise exception 'Decision must be approved or declined' using errcode = '22023';
  end if;

  select r.user_id, r.status
    into requester_id, request_status
    from public.organizer_requests as r
   where r.id = request_id
   for update;

  if not found or request_status <> 'pending' then
    raise exception 'Pending organizer request not found' using errcode = 'P0002';
  end if;

  update public.organizer_requests
     set status = decision,
         reviewed_by = auth.uid(),
         reviewed_at = now()
   where id = request_id;

  if decision = 'approved' then
    update public.profiles
       set role = 'organizer'
     where id = requester_id and role = 'member';
  end if;
end;
$$;

-- Only coarse, anonymous counts are exposed; individual RSVP rows remain private.
create or replace function public.get_plan_interest_counts(requested_plan_ids uuid[])
returns table (plan_id uuid, going_count bigint, together_count bigint)
language sql
stable
security definer
set search_path = ''
as $$
  select
    p.id as plan_id,
    count(r.id) filter (where r.intent = 'going') as going_count,
    count(r.id) filter (where r.intent = 'together') as together_count
  from public.plans as p
  join public.communities as c on c.id = p.community_id
  left join public.rsvps as r on r.plan_id = p.id
  where p.id = any(coalesce(requested_plan_ids, array[]::uuid[]))
    and p.status = 'published'
    and c.status = 'active'
    and c.visibility = 'public'
  group by p.id;
$$;

alter table public.profiles enable row level security;
alter table public.communities enable row level security;
alter table public.community_members enable row level security;
alter table public.plans enable row level security;
alter table public.rsvps enable row level security;
alter table public.organizer_requests enable row level security;

create policy profiles_read_self_or_admin
  on public.profiles for select to authenticated
  using (id = auth.uid() or public.is_admin());
create policy profiles_update_self
  on public.profiles for update to authenticated
  using (id = auth.uid()) with check (id = auth.uid());

create policy communities_read_public_or_member
  on public.communities for select to anon, authenticated
  using (
    (status = 'active' and visibility = 'public')
    or public.can_manage_community(id)
    or public.is_community_member(id)
  );
create policy communities_create_as_organizer
  on public.communities for insert to authenticated
  with check (
    created_by = auth.uid()
    and public.current_account_role() in ('organizer', 'admin')
  );
create policy communities_update_as_manager
  on public.communities for update to authenticated
  using (public.can_manage_community(id))
  with check (public.can_manage_community(id));
create policy communities_delete_as_manager
  on public.communities for delete to authenticated
  using (public.can_manage_community(id));

create policy community_members_read_self_or_manager
  on public.community_members for select to authenticated
  using (
    user_id = auth.uid()
    or public.can_manage_community(community_id)
    or public.is_admin()
  );
create policy community_members_join_public
  on public.community_members for insert to authenticated
  with check (
    user_id = auth.uid()
    and role = 'member'
    and exists (
      select 1 from public.communities as c
      where c.id = community_id and c.status = 'active' and c.visibility = 'public'
    )
  );
create policy community_members_leave_or_remove_member
  on public.community_members for delete to authenticated
  using (
    (user_id = auth.uid() and role = 'member')
    or (role = 'member' and public.can_manage_community(community_id))
  );

create policy plans_read_visible_communities
  on public.plans for select to anon, authenticated
  using (
    public.is_admin()
    or public.can_manage_community(community_id)
    or (
      status = 'published'
      and exists (
        select 1 from public.communities as c
        where c.id = community_id
          and c.status = 'active'
          and (
            c.visibility = 'public'
            or public.is_community_member(c.id)
          )
      )
    )
  );
create policy plans_create_by_community_manager
  on public.plans for insert to authenticated
  with check (
    created_by = auth.uid()
    and public.can_manage_community(community_id)
  );
create policy plans_update_by_community_manager
  on public.plans for update to authenticated
  using (public.can_manage_community(community_id))
  with check (public.can_manage_community(community_id));
create policy plans_delete_by_community_manager
  on public.plans for delete to authenticated
  using (public.can_manage_community(community_id));

create policy rsvps_read_self_or_community_manager
  on public.rsvps for select to authenticated
  using (
    user_id = auth.uid()
    or public.is_admin()
    or exists (
      select 1 from public.plans as p
      where p.id = plan_id and public.can_manage_community(p.community_id)
    )
  );
create policy rsvps_create_for_joined_community
  on public.rsvps for insert to authenticated
  with check (
    user_id = auth.uid()
    and exists (
      select 1
      from public.plans as p
      join public.communities as c on c.id = p.community_id
      join public.community_members as cm on cm.community_id = c.id
      where p.id = plan_id
        and p.status = 'published'
        and c.status = 'active'
        and cm.user_id = auth.uid()
    )
  );
create policy rsvps_update_self
  on public.rsvps for update to authenticated
  using (user_id = auth.uid())
  with check (user_id = auth.uid());
create policy rsvps_delete_self
  on public.rsvps for delete to authenticated
  using (user_id = auth.uid());

create policy organizer_requests_read_self_or_admin
  on public.organizer_requests for select to authenticated
  using (user_id = auth.uid() or public.is_admin());

revoke all on table public.profiles, public.communities, public.community_members,
  public.plans, public.rsvps, public.organizer_requests from anon, authenticated;

grant usage on schema public to anon, authenticated;
grant select on public.communities, public.plans to anon, authenticated;
grant insert (name, city, topic, description, visibility, created_by)
  on public.communities to authenticated;
grant update (name, city, topic, description, visibility, status)
  on public.communities to authenticated;
grant delete on public.communities to authenticated;

grant select on public.community_members to authenticated;
grant insert (community_id, user_id) on public.community_members to authenticated;
grant delete on public.community_members to authenticated;

grant insert (community_id, title, starts_at, location, description, source_url, created_by)
  on public.plans to authenticated;
grant update (title, starts_at, location, description, source_url, status)
  on public.plans to authenticated;
grant delete on public.plans to authenticated;

grant select on public.rsvps to authenticated;
grant insert (plan_id, user_id, intent) on public.rsvps to authenticated;
grant update (intent) on public.rsvps to authenticated;
grant delete on public.rsvps to authenticated;

grant select on public.profiles to authenticated;
grant update (display_name, avatar_url, locale) on public.profiles to authenticated;
grant select on public.organizer_requests to authenticated;

revoke all on function public.touch_updated_at() from public, anon, authenticated;
revoke all on function public.handle_new_meetugo_user() from public, anon, authenticated;
revoke all on function public.add_community_creator_as_organizer() from public, anon, authenticated;
revoke all on function public.current_account_role() from public, anon, authenticated;
revoke all on function public.is_admin() from public, anon, authenticated;
revoke all on function public.is_community_member(uuid) from public, anon, authenticated;
revoke all on function public.can_manage_community(uuid) from public, anon, authenticated;
revoke all on function public.request_organizer_access(text) from public, anon, authenticated;
revoke all on function public.review_organizer_request(uuid, text) from public, anon, authenticated;
revoke all on function public.get_plan_interest_counts(uuid[]) from public, anon, authenticated;

grant execute on function public.current_account_role() to authenticated;
grant execute on function public.is_admin() to anon, authenticated;
grant execute on function public.is_community_member(uuid) to anon, authenticated;
grant execute on function public.can_manage_community(uuid) to anon, authenticated;
grant execute on function public.request_organizer_access(text) to authenticated;
grant execute on function public.review_organizer_request(uuid, text) to authenticated;
grant execute on function public.get_plan_interest_counts(uuid[]) to anon, authenticated;
