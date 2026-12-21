-- Private personal plans are separate from community activities. Every row is
-- owned by one authenticated account and is invisible to all other roles.
create table public.personal_plans (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  title text not null check (char_length(btrim(title)) between 1 and 90),
  starts_at timestamptz,
  location text not null default '' check (char_length(location) <= 120),
  description text not null default '' check (char_length(description) <= 500),
  source_url text check (source_url is null or (char_length(source_url) <= 2000 and source_url ~* '^https?://')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index personal_plans_owner_date_idx
  on public.personal_plans (user_id, starts_at nulls last, created_at desc);

create trigger personal_plans_touch_updated_at
before update on public.personal_plans
for each row execute function public.touch_updated_at();

alter table public.personal_plans enable row level security;

create policy personal_plans_owner_access
  on public.personal_plans for all to authenticated
  using (user_id = auth.uid())
  with check (user_id = auth.uid());

revoke all on table public.personal_plans from anon, authenticated;
grant select, insert, update, delete on public.personal_plans to authenticated;
