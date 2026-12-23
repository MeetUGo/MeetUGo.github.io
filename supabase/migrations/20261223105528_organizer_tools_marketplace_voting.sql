-- Organizer tool marketplace foundation and the first native tool: community voting.
-- The catalog supports free/paid metadata, but paid checkout and third-party code execution
-- are intentionally not enabled in this release.

create table public.developer_profiles (
  user_id uuid primary key references auth.users (id) on delete cascade,
  display_name text not null check (char_length(btrim(display_name)) between 2 and 80),
  bio text not null default '' check (char_length(bio) <= 500),
  website_url text not null default '' check (
    website_url = '' or (char_length(website_url) <= 500 and website_url ~* '^https?://[^[:space:]]+$')
  ),
  status text not null default 'pending' check (status in ('pending', 'approved', 'declined', 'suspended')),
  applied_at timestamptz not null default now(),
  reviewed_by uuid references auth.users (id) on delete set null,
  reviewed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.marketplace_tools (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9][a-z0-9-]{1,62}$'),
  name text not null check (char_length(btrim(name)) between 2 and 100),
  summary text not null default '' check (char_length(summary) <= 500),
  category text not null check (category in ('voting', 'planning', 'engagement', 'other')),
  tool_kind text not null check (tool_kind in ('native_poll', 'catalog_only')),
  pricing_model text not null check (pricing_model in ('free', 'paid')),
  price_amount numeric(10, 2) not null default 0 check (price_amount >= 0),
  currency text not null default 'USD' check (currency ~ '^[A-Z]{3}$'),
  publisher_user_id uuid references public.developer_profiles (user_id) on delete restrict,
  publisher_name text not null default 'MeetUGo' check (char_length(btrim(publisher_name)) between 2 and 80),
  is_platform boolean not null default false,
  status text not null default 'draft' check (status in ('draft', 'pending_review', 'published', 'rejected', 'archived')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint marketplace_tools_price_matches_model check (
    (pricing_model = 'free' and price_amount = 0)
    or (pricing_model = 'paid' and price_amount > 0)
  ),
  constraint marketplace_tools_publisher_matches_type check (
    (is_platform and publisher_user_id is null)
    or (not is_platform and publisher_user_id is not null)
  )
);

create table public.community_tool_installations (
  community_id uuid not null references public.communities (id) on delete cascade,
  tool_id uuid not null references public.marketplace_tools (id) on delete cascade,
  installed_by uuid not null references auth.users (id) on delete restrict,
  installed_at timestamptz not null default now(),
  primary key (community_id, tool_id)
);

create table public.activity_polls (
  id uuid primary key default gen_random_uuid(),
  plan_id uuid not null references public.plans (id) on delete cascade,
  created_by uuid not null references auth.users (id) on delete restrict,
  title text not null check (char_length(btrim(title)) between 2 and 120),
  description text not null default '' check (char_length(description) <= 500),
  poll_type text not null check (poll_type in ('people', 'items')),
  max_choices smallint not null default 1 check (max_choices between 1 and 5),
  status text not null default 'open' check (status in ('open', 'closed')),
  closes_at timestamptz,
  closed_at timestamptz,
  created_at timestamptz not null default now()
);

create table public.activity_poll_options (
  id uuid primary key default gen_random_uuid(),
  poll_id uuid not null references public.activity_polls (id) on delete cascade,
  label text not null check (char_length(btrim(label)) between 1 and 120),
  position smallint not null check (position between 0 and 19),
  created_at timestamptz not null default now(),
  unique (id, poll_id),
  unique (poll_id, position)
);

create table public.activity_poll_votes (
  poll_id uuid not null references public.activity_polls (id) on delete cascade,
  option_id uuid not null,
  user_id uuid not null references auth.users (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (poll_id, user_id, option_id),
  foreign key (option_id, poll_id)
    references public.activity_poll_options (id, poll_id) on delete cascade
);

create index marketplace_tools_status_category_idx
  on public.marketplace_tools (status, category, created_at desc);
create index community_tool_installations_tool_idx
  on public.community_tool_installations (tool_id, community_id);
create index activity_polls_plan_status_idx
  on public.activity_polls (plan_id, status, created_at desc);
create index activity_poll_options_poll_position_idx
  on public.activity_poll_options (poll_id, position);
create index activity_poll_votes_option_idx
  on public.activity_poll_votes (option_id, poll_id);
create index activity_poll_votes_user_idx
  on public.activity_poll_votes (user_id, poll_id);

create trigger developer_profiles_touch_updated_at
before update on public.developer_profiles
for each row execute function public.touch_updated_at();
create trigger marketplace_tools_touch_updated_at
before update on public.marketplace_tools
for each row execute function public.touch_updated_at();

alter table public.developer_profiles enable row level security;
alter table public.marketplace_tools enable row level security;
alter table public.community_tool_installations enable row level security;
alter table public.activity_polls enable row level security;
alter table public.activity_poll_options enable row level security;
alter table public.activity_poll_votes enable row level security;

create or replace function public.can_access_activity_poll(target_plan_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select auth.uid() is not null and exists (
    select 1
    from public.plans as plan
    join public.communities as community on community.id = plan.community_id
    where plan.id = target_plan_id
      and plan.status = 'published'
      and community.status = 'active'
      and (
        public.can_manage_community(community.id)
        or public.is_community_member(community.id)
      )
  );
$$;

create policy developer_profiles_read_self_or_admin
  on public.developer_profiles for select to authenticated
  using (user_id = auth.uid() or public.is_admin());

create policy marketplace_tools_read_visible
  on public.marketplace_tools for select to authenticated
  using (
    status = 'published'
    or publisher_user_id = auth.uid()
    or public.is_admin()
  );

create policy community_tool_installations_read_manager
  on public.community_tool_installations for select to authenticated
  using (public.can_manage_community(community_id));

create policy activity_polls_read_community_members
  on public.activity_polls for select to authenticated
  using (public.can_access_activity_poll(plan_id));

create policy activity_poll_options_read_community_members
  on public.activity_poll_options for select to authenticated
  using (
    exists (
      select 1
      from public.activity_polls as poll
      where poll.id = poll_id
        and public.can_access_activity_poll(poll.plan_id)
    )
  );

create policy activity_poll_votes_read_own_ballot
  on public.activity_poll_votes for select to authenticated
  using (
    user_id = auth.uid()
    and exists (
      select 1
      from public.activity_polls as poll
      where poll.id = activity_poll_votes.poll_id
        and public.can_access_activity_poll(poll.plan_id)
    )
  );

revoke all on table public.developer_profiles,
  public.marketplace_tools,
  public.community_tool_installations,
  public.activity_polls,
  public.activity_poll_options,
  public.activity_poll_votes
from anon, authenticated;

grant select on public.developer_profiles,
  public.marketplace_tools,
  public.community_tool_installations,
  public.activity_polls,
  public.activity_poll_options,
  public.activity_poll_votes
to authenticated;

create or replace function public.apply_for_developer_account(
  p_display_name text,
  p_bio text default '',
  p_website_url text default ''
)
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  existing_status text;
  normalized_name text := btrim(coalesce(p_display_name, ''));
  normalized_bio text := coalesce(p_bio, '');
  normalized_website text := btrim(coalesce(p_website_url, ''));
begin
  if auth.uid() is null then
    raise exception 'Authentication required' using errcode = '42501';
  end if;
  if char_length(normalized_name) < 2 or char_length(normalized_name) > 80 then
    raise exception 'Developer display name must be between 2 and 80 characters' using errcode = '22023';
  end if;
  if char_length(normalized_bio) > 500 then
    raise exception 'Developer bio must be at most 500 characters' using errcode = '22023';
  end if;
  if char_length(normalized_website) > 500
    or (normalized_website <> '' and normalized_website !~* '^https?://[^[:space:]]+$') then
    raise exception 'Website must be an http or https URL' using errcode = '22023';
  end if;

  select developer.status into existing_status
  from public.developer_profiles as developer
  where developer.user_id = auth.uid()
  for update;

  if existing_status in ('pending', 'approved', 'suspended') then
    raise exception 'A developer application already exists for this account' using errcode = '23505';
  elsif existing_status = 'declined' then
    update public.developer_profiles
    set display_name = normalized_name,
        bio = normalized_bio,
        website_url = normalized_website,
        status = 'pending',
        applied_at = now(),
        reviewed_by = null,
        reviewed_at = null
    where user_id = auth.uid();
  else
    insert into public.developer_profiles (user_id, display_name, bio, website_url)
    values (auth.uid(), normalized_name, normalized_bio, normalized_website);
  end if;
  return 'pending';
end;
$$;

create or replace function public.review_developer_application(
  p_user_id uuid,
  p_decision text
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not public.is_admin() then
    raise exception 'Administrator permission required' using errcode = '42501';
  end if;
  if p_decision is null or p_decision not in ('approved', 'declined') then
    raise exception 'Decision must be approved or declined' using errcode = '22023';
  end if;
  update public.developer_profiles
  set status = p_decision,
      reviewed_by = auth.uid(),
      reviewed_at = now()
  where user_id = p_user_id and status = 'pending';
  if not found then
    raise exception 'Pending developer application not found' using errcode = 'P0002';
  end if;
end;
$$;

create or replace function public.submit_marketplace_tool(
  p_slug text,
  p_name text,
  p_summary text,
  p_category text,
  p_pricing_model text,
  p_price_amount numeric,
  p_currency text default 'USD'
)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  normalized_slug text := lower(btrim(coalesce(p_slug, '')));
  normalized_name text := btrim(coalesce(p_name, ''));
  normalized_summary text := btrim(coalesce(p_summary, ''));
  normalized_currency text := upper(btrim(coalesce(p_currency, '')));
  developer_name text;
  existing_tool public.marketplace_tools%rowtype;
  saved_tool_id uuid;
begin
  if auth.uid() is null then
    raise exception 'Authentication required' using errcode = '42501';
  end if;
  select developer.display_name into developer_name
  from public.developer_profiles as developer
  where developer.user_id = auth.uid() and developer.status = 'approved';
  if developer_name is null then
    raise exception 'An approved developer account is required' using errcode = '42501';
  end if;
  if normalized_slug !~ '^[a-z0-9][a-z0-9-]{1,62}$'
    or normalized_name !~ '[^[:space:]]'
    or char_length(normalized_name) < 2 or char_length(normalized_name) > 100
    or char_length(normalized_summary) > 500 then
    raise exception 'Tool name, slug, or summary is invalid' using errcode = '22023';
  end if;
  if p_category is null or p_category not in ('voting', 'planning', 'engagement', 'other') then
    raise exception 'Tool category is invalid' using errcode = '22023';
  end if;
  if p_pricing_model is null or p_pricing_model not in ('free', 'paid')
    or p_price_amount is null
    or (p_pricing_model = 'free' and p_price_amount <> 0)
    or (p_pricing_model = 'paid' and p_price_amount <= 0)
    or p_price_amount >= 100000000 then
    raise exception 'Tool pricing is invalid' using errcode = '22023';
  end if;
  if normalized_currency !~ '^[A-Z]{3}$' then
    raise exception 'Currency must use a three-letter code' using errcode = '22023';
  end if;

  select tool.* into existing_tool
  from public.marketplace_tools as tool
  where tool.slug = normalized_slug
  for update;
  if found then
    if existing_tool.publisher_user_id is distinct from auth.uid() or existing_tool.status <> 'rejected' then
      raise exception 'This marketplace slug is unavailable' using errcode = '23505';
    end if;
    update public.marketplace_tools
    set name = normalized_name,
        summary = normalized_summary,
        category = p_category,
        pricing_model = p_pricing_model,
        price_amount = p_price_amount,
        currency = normalized_currency,
        publisher_name = developer_name,
        tool_kind = 'catalog_only',
        status = 'pending_review'
    where id = existing_tool.id
    returning id into saved_tool_id;
    return saved_tool_id;
  end if;

  insert into public.marketplace_tools (
    slug, name, summary, category, tool_kind, pricing_model, price_amount,
    currency, publisher_user_id, publisher_name, is_platform, status
  ) values (
    normalized_slug, normalized_name, normalized_summary, p_category, 'catalog_only',
    p_pricing_model, p_price_amount, normalized_currency,
    auth.uid(), developer_name, false, 'pending_review'
  ) returning id into saved_tool_id;
  return saved_tool_id;
end;
$$;

create or replace function public.review_marketplace_tool(
  p_tool_id uuid,
  p_decision text
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  selected_publisher_id uuid;
  selected_developer_status text;
begin
  if not public.is_admin() then
    raise exception 'Administrator permission required' using errcode = '42501';
  end if;
  if p_decision is null or p_decision not in ('approved', 'rejected') then
    raise exception 'Decision must be approved or rejected' using errcode = '22023';
  end if;
  select tool.publisher_user_id into selected_publisher_id
  from public.marketplace_tools as tool
  where tool.id = p_tool_id and tool.status = 'pending_review'
  for update;
  if not found then
    raise exception 'Pending marketplace listing not found' using errcode = 'P0002';
  end if;
  if p_decision = 'approved' then
    select developer.status into selected_developer_status
    from public.developer_profiles as developer
    where developer.user_id = selected_publisher_id;
    if selected_developer_status is distinct from 'approved' then
      raise exception 'Publisher developer account is not approved' using errcode = '42501';
    end if;
  end if;
  update public.marketplace_tools
  set status = case when p_decision = 'approved' then 'published' else 'rejected' end
  where id = p_tool_id and status = 'pending_review';
end;
$$;

create or replace function public.install_marketplace_tool(
  p_tool_id uuid,
  p_community_id uuid
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  selected_tool public.marketplace_tools%rowtype;
  selected_community_status text;
begin
  if auth.uid() is null then
    raise exception 'Authentication required' using errcode = '42501';
  end if;
  if not public.can_manage_community(p_community_id) then
    raise exception 'Organizer permission required' using errcode = '42501';
  end if;
  select community.status into selected_community_status
  from public.communities as community
  where community.id = p_community_id;
  if selected_community_status is distinct from 'active' then
    raise exception 'Only approved communities can install tools' using errcode = '42501';
  end if;

  select tool.* into selected_tool
  from public.marketplace_tools as tool
  where tool.id = p_tool_id and tool.status = 'published';
  if not found then
    raise exception 'Marketplace tool not found' using errcode = 'P0002';
  end if;
  if selected_tool.pricing_model <> 'free' then
    raise exception 'Paid tool checkout is not available yet' using errcode = '55000';
  end if;
  if selected_tool.tool_kind <> 'native_poll' then
    raise exception 'This tool runtime is not available yet' using errcode = '55000';
  end if;

  insert into public.community_tool_installations (community_id, tool_id, installed_by)
  values (p_community_id, p_tool_id, auth.uid())
  on conflict (community_id, tool_id) do nothing;
end;
$$;

create or replace function public.create_activity_poll(
  p_plan_id uuid,
  p_title text,
  p_description text,
  p_poll_type text,
  p_max_choices integer,
  p_closes_at timestamptz,
  p_options jsonb
)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  selected_community_id uuid;
  new_poll_id uuid;
  normalized_title text := btrim(coalesce(p_title, ''));
  normalized_description text := coalesce(p_description, '');
  option_count integer;
begin
  if auth.uid() is null then
    raise exception 'Authentication required' using errcode = '42501';
  end if;
  select plan.community_id into selected_community_id
  from public.plans as plan
  join public.communities as community on community.id = plan.community_id
  where plan.id = p_plan_id and plan.status = 'published' and community.status = 'active';
  if selected_community_id is null or not public.can_manage_community(selected_community_id) then
    raise exception 'Organizer permission required for this activity' using errcode = '42501';
  end if;
  if not exists (
    select 1
    from public.community_tool_installations as installation
    join public.marketplace_tools as tool on tool.id = installation.tool_id
    where installation.community_id = selected_community_id
      and tool.slug = 'community-voting'
      and tool.status = 'published'
      and tool.tool_kind = 'native_poll'
  ) then
    raise exception 'Install the community voting tool before creating a poll' using errcode = '42501';
  end if;
  if char_length(normalized_title) < 2 or char_length(normalized_title) > 120
    or char_length(normalized_description) > 500 then
    raise exception 'Poll title or description is invalid' using errcode = '22023';
  end if;
  if p_poll_type is null or p_poll_type not in ('people', 'items') then
    raise exception 'Poll type must be people or items' using errcode = '22023';
  end if;
  if p_max_choices is null or p_max_choices not between 1 and 5 then
    raise exception 'Maximum choices must be between 1 and 5' using errcode = '22023';
  end if;
  if jsonb_typeof(p_options) is distinct from 'array' then
    raise exception 'Poll options must be an array' using errcode = '22023';
  end if;
  option_count := jsonb_array_length(p_options);
  if option_count < 2 or option_count > 20 or p_max_choices > option_count then
    raise exception 'A poll needs 2 to 20 options and no more choices than options' using errcode = '22023';
  end if;
  if exists (
    select 1
    from jsonb_array_elements(p_options) as option_value(value)
    where jsonb_typeof(option_value.value) is distinct from 'object'
      or char_length(btrim(coalesce(option_value.value ->> 'label', ''))) < 1
      or char_length(btrim(coalesce(option_value.value ->> 'label', ''))) > 120
  ) then
    raise exception 'Each poll option needs a label of at most 120 characters' using errcode = '22023';
  end if;
  if exists (
    select lower(btrim(option_value.value ->> 'label'))
    from jsonb_array_elements(p_options) as option_value(value)
    group by lower(btrim(option_value.value ->> 'label'))
    having count(*) > 1
  ) then
    raise exception 'Poll options must be unique' using errcode = '22023';
  end if;
  if p_closes_at is not null and p_closes_at <= now() then
    raise exception 'Poll closing time must be in the future' using errcode = '22023';
  end if;

  insert into public.activity_polls (
    plan_id, created_by, title, description, poll_type, max_choices, closes_at
  ) values (
    p_plan_id, auth.uid(), normalized_title, normalized_description, p_poll_type, p_max_choices, p_closes_at
  ) returning id into new_poll_id;

  insert into public.activity_poll_options (poll_id, label, position)
  select new_poll_id, btrim(option_value.value ->> 'label'), (option_value.ordinality - 1)::smallint
  from jsonb_array_elements(p_options) with ordinality as option_value(value, ordinality);

  return new_poll_id;
end;
$$;

create or replace function public.get_activity_polls(p_plan_id uuid)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  poll_rows jsonb;
begin
  if auth.uid() is null then
    raise exception 'Authentication required' using errcode = '42501';
  end if;
  if not public.can_access_activity_poll(p_plan_id) then
    raise exception 'This activity is not available to you' using errcode = '42501';
  end if;
  select coalesce(
    jsonb_agg(
      jsonb_build_object(
        'id', poll.id,
        'plan_id', poll.plan_id,
        'title', poll.title,
        'description', poll.description,
        'poll_type', poll.poll_type,
        'max_choices', poll.max_choices,
        'status', case when poll.status = 'open' and poll.closes_at is not null and poll.closes_at <= now() then 'closed' else poll.status end,
        'closes_at', poll.closes_at,
        'created_at', poll.created_at,
        'can_manage', public.can_manage_community(plan.community_id),
        'results_visible', poll.status = 'closed'
          or (poll.closes_at is not null and poll.closes_at <= now())
          or exists (
            select 1 from public.activity_poll_votes as viewer_vote
            where viewer_vote.poll_id = poll.id and viewer_vote.user_id = auth.uid()
          ),
        'total_voters', case
          when poll.status = 'closed'
            or (poll.closes_at is not null and poll.closes_at <= now())
            or exists (
              select 1 from public.activity_poll_votes as viewer_vote
              where viewer_vote.poll_id = poll.id and viewer_vote.user_id = auth.uid()
            )
          then (select count(distinct vote.user_id) from public.activity_poll_votes as vote where vote.poll_id = poll.id)
          else 0
        end,
        'viewer_option_ids', coalesce((
          select jsonb_agg(vote.option_id order by option.position)
          from public.activity_poll_votes as vote
          join public.activity_poll_options as option on option.id = vote.option_id and option.poll_id = vote.poll_id
          where vote.poll_id = poll.id and vote.user_id = auth.uid()
        ), '[]'::jsonb),
        'options', coalesce((
          select jsonb_agg(
            jsonb_build_object(
              'id', option.id,
              'label', option.label,
              'position', option.position,
              'vote_count', case
                when poll.status = 'closed'
                  or (poll.closes_at is not null and poll.closes_at <= now())
                  or exists (
                    select 1 from public.activity_poll_votes as viewer_vote
                    where viewer_vote.poll_id = poll.id and viewer_vote.user_id = auth.uid()
                  )
                then (select count(*) from public.activity_poll_votes as vote where vote.option_id = option.id and vote.poll_id = poll.id)
                else 0
              end
            ) order by option.position
          )
          from public.activity_poll_options as option
          where option.poll_id = poll.id
        ), '[]'::jsonb)
      ) order by poll.created_at desc
    ), '[]'::jsonb
  ) into poll_rows
  from public.activity_polls as poll
  join public.plans as plan on plan.id = poll.plan_id
  where poll.plan_id = p_plan_id;
  return poll_rows;
end;
$$;

create or replace function public.submit_activity_vote(
  p_poll_id uuid,
  p_option_ids uuid[]
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  selected_plan_id uuid;
  selected_community_id uuid;
  selected_status text;
  selected_closes_at timestamptz;
  selected_max_choices smallint;
  requested_count integer := coalesce(cardinality(p_option_ids), 0);
  matching_count integer;
begin
  if auth.uid() is null then
    raise exception 'Authentication required' using errcode = '42501';
  end if;
  select poll.plan_id, plan.community_id, poll.status, poll.closes_at, poll.max_choices
    into selected_plan_id, selected_community_id, selected_status, selected_closes_at, selected_max_choices
  from public.activity_polls as poll
  join public.plans as plan on plan.id = poll.plan_id
  join public.communities as community on community.id = plan.community_id
  where poll.id = p_poll_id and plan.status = 'published' and community.status = 'active'
  for update of poll;
  if selected_plan_id is null or not public.can_access_activity_poll(selected_plan_id) then
    raise exception 'This poll is not available to you' using errcode = '42501';
  end if;
  if selected_status <> 'open' or (selected_closes_at is not null and selected_closes_at <= now()) then
    raise exception 'This poll is closed' using errcode = '55000';
  end if;
  if not exists (
    select 1
    from public.community_tool_installations as installation
    join public.marketplace_tools as tool on tool.id = installation.tool_id
    where installation.community_id = selected_community_id
      and tool.slug = 'community-voting'
      and tool.status = 'published'
      and tool.tool_kind = 'native_poll'
  ) then
    raise exception 'The community voting tool is not installed' using errcode = '42501';
  end if;
  if requested_count < 1 or requested_count > selected_max_choices then
    raise exception 'Select between 1 and the allowed number of options' using errcode = '22023';
  end if;
  if (select count(distinct choices.option_id) from unnest(p_option_ids) as choices(option_id)) <> requested_count then
    raise exception 'Duplicate vote choices are not allowed' using errcode = '22023';
  end if;
  select count(*) into matching_count
  from public.activity_poll_options as option
  where option.poll_id = p_poll_id and option.id = any(p_option_ids);
  if matching_count <> requested_count then
    raise exception 'One or more choices do not belong to this poll' using errcode = '22023';
  end if;

  delete from public.activity_poll_votes
  where poll_id = p_poll_id and user_id = auth.uid();
  insert into public.activity_poll_votes (poll_id, option_id, user_id)
  select p_poll_id, choices.option_id, auth.uid()
  from unnest(p_option_ids) as choices(option_id);
end;
$$;

create or replace function public.close_activity_poll(p_poll_id uuid)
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
  from public.activity_polls as poll
  join public.plans as plan on plan.id = poll.plan_id
  where poll.id = p_poll_id
  for update of poll;
  if selected_community_id is null or not public.can_manage_community(selected_community_id) then
    raise exception 'Organizer permission required' using errcode = '42501';
  end if;
  update public.activity_polls
  set status = 'closed', closed_at = coalesce(closed_at, now())
  where id = p_poll_id and status = 'open';
end;
$$;

revoke all on function public.can_access_activity_poll(uuid) from public, anon, authenticated;
revoke all on function public.apply_for_developer_account(text, text, text) from public, anon, authenticated;
revoke all on function public.review_developer_application(uuid, text) from public, anon, authenticated;
revoke all on function public.submit_marketplace_tool(text, text, text, text, text, numeric, text) from public, anon, authenticated;
revoke all on function public.review_marketplace_tool(uuid, text) from public, anon, authenticated;
revoke all on function public.install_marketplace_tool(uuid, uuid) from public, anon, authenticated;
revoke all on function public.create_activity_poll(uuid, text, text, text, integer, timestamptz, jsonb) from public, anon, authenticated;
revoke all on function public.get_activity_polls(uuid) from public, anon, authenticated;
revoke all on function public.submit_activity_vote(uuid, uuid[]) from public, anon, authenticated;
revoke all on function public.close_activity_poll(uuid) from public, anon, authenticated;

grant execute on function public.can_access_activity_poll(uuid) to authenticated;
grant execute on function public.apply_for_developer_account(text, text, text) to authenticated;
grant execute on function public.review_developer_application(uuid, text) to authenticated;
grant execute on function public.submit_marketplace_tool(text, text, text, text, text, numeric, text) to authenticated;
grant execute on function public.review_marketplace_tool(uuid, text) to authenticated;
grant execute on function public.install_marketplace_tool(uuid, uuid) to authenticated;
grant execute on function public.create_activity_poll(uuid, text, text, text, integer, timestamptz, jsonb) to authenticated;
grant execute on function public.get_activity_polls(uuid) to authenticated;
grant execute on function public.submit_activity_vote(uuid, uuid[]) to authenticated;
grant execute on function public.close_activity_poll(uuid) to authenticated;

insert into public.marketplace_tools (
  slug, name, summary, category, tool_kind, pricing_model, price_amount,
  currency, publisher_name, is_platform, status
) values (
  'community-voting',
  'People & items voting',
  'Run a simple, community-scoped vote for people or items attached to an activity.',
  'voting',
  'native_poll',
  'free',
  0,
  'USD',
  'MeetUGo',
  true,
  'published'
) on conflict (slug) do nothing;
