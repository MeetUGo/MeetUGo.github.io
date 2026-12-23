-- Start date/time is required for every plan type. Do not invent timestamps for legacy rows.
do $$
begin
  if exists (select 1 from public.plans where starts_at is null)
    or exists (select 1 from public.companion_plans where starts_at is null)
    or exists (select 1 from public.personal_plans where starts_at is null) then
    raise exception 'Cannot require plan start times while existing rows have no start time; resolve those rows before applying this migration.';
  end if;
end;
$$;

alter table public.plans alter column starts_at set not null;
alter table public.companion_plans alter column starts_at set not null;
alter table public.personal_plans alter column starts_at set not null;

notify pgrst, 'reload schema';
