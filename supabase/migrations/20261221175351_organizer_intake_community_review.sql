-- Require useful organizer applications and keep new communities private until admin approval.
-- All status transitions and review actions are protected by database functions and RLS.

alter table public.organizer_requests
  add column community_idea text not null default '' check (char_length(community_idea) <= 180),
  add column planned_activities text not null default '' check (char_length(planned_activities) <= 700),
  add column organizing_experience text not null default '' check (char_length(organizing_experience) <= 700),
  add column community_guidelines text not null default '' check (char_length(community_guidelines) <= 700);

-- Remove the previous one-field application endpoint so it cannot bypass the new required answers.
drop function public.request_organizer_access(text);

create or replace function public.request_organizer_access(
  p_community_idea text,
  p_planned_activities text,
  p_organizing_experience text,
  p_community_guidelines text
)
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
  if char_length(btrim(coalesce(p_community_idea, ''))) < 10
    or char_length(btrim(coalesce(p_planned_activities, ''))) < 20
    or char_length(btrim(coalesce(p_community_guidelines, ''))) < 20 then
    raise exception 'Community idea, planned activities, and community guidelines require more detail' using errcode = '22023';
  end if;
  if char_length(btrim(coalesce(p_community_idea, ''))) > 180
    or char_length(btrim(coalesce(p_planned_activities, ''))) > 700
    or char_length(btrim(coalesce(p_organizing_experience, ''))) > 700
    or char_length(btrim(coalesce(p_community_guidelines, ''))) > 700 then
    raise exception 'Organizer application answers exceed the allowed length' using errcode = '22023';
  end if;

  insert into public.organizer_requests (
    user_id, community_idea, planned_activities, organizing_experience, community_guidelines
  )
  values (
    auth.uid(),
    btrim(p_community_idea),
    btrim(p_planned_activities),
    btrim(coalesce(p_organizing_experience, '')),
    btrim(p_community_guidelines)
  )
  returning id into new_request_id;
  return new_request_id;
end;
$$;

alter table public.communities alter column status set default 'pending';
alter table public.communities drop constraint communities_status_check;
alter table public.communities
  add constraint communities_status_check
  check (status in ('pending', 'active', 'declined', 'archived'));

-- Only an administrator can approve or decline a pending community. Editing public copy
-- puts an approved/declined community back into the review queue.
create or replace function public.resubmit_community_for_review()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if (new.name, new.city, new.topic, new.description, new.visibility)
       is distinct from
     (old.name, old.city, old.topic, old.description, old.visibility) then
    new.status := 'pending';
  end if;
  return new;
end;
$$;

create trigger communities_resubmit_before_update
before update on public.communities
for each row execute function public.resubmit_community_for_review();

create or replace function public.review_community(target_community_id uuid, decision text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  current_status text;
begin
  if not public.is_admin() then
    raise exception 'Administrator permission required' using errcode = '42501';
  end if;
  if decision is null or decision not in ('approved', 'declined') then
    raise exception 'Decision must be approved or declined' using errcode = '22023';
  end if;

  select c.status
    into current_status
    from public.communities as c
   where c.id = target_community_id
   for update;

  if not found or current_status <> 'pending' then
    raise exception 'Pending community not found' using errcode = 'P0002';
  end if;

  update public.communities
     set status = case when decision = 'approved' then 'active' else 'declined' end
   where id = target_community_id;
end;
$$;

-- A community description is required before it can be submitted. Existing active rows
-- remain readable even if they predate this rule.
drop policy communities_read_public_or_member on public.communities;
create policy communities_read_public_or_member
  on public.communities for select to anon, authenticated
  using (
    (status = 'active' and (visibility = 'public' or public.is_community_member(id)))
    or public.can_manage_community(id)
  );

drop policy communities_create_as_organizer on public.communities;
create policy communities_create_as_organizer
  on public.communities for insert to authenticated
  with check (
    created_by = auth.uid()
    and public.current_account_role() in ('organizer', 'admin')
    and status = 'pending'
    and visibility = 'public'
    and char_length(btrim(description)) between 10 and 500
  );

drop policy communities_update_as_manager on public.communities;
create policy communities_update_as_manager
  on public.communities for update to authenticated
  using (public.can_manage_community(id))
  with check (
    public.can_manage_community(id)
    and char_length(btrim(description)) between 10 and 500
  );

-- Community activities can only be created after the community itself is approved.
drop policy plans_create_by_community_manager on public.plans;
create policy plans_create_by_community_manager
  on public.plans for insert to authenticated
  with check (
    created_by = auth.uid()
    and public.can_manage_community(community_id)
    and exists (
      select 1 from public.communities as c
      where c.id = community_id and c.status = 'active'
    )
  );

-- Do not let a direct table update skip the review function and set status itself.
revoke update on public.communities from anon, authenticated;
revoke update (status) on public.communities from anon, authenticated;
grant update (name, city, topic, description, visibility)
  on public.communities to authenticated;

revoke all on function public.request_organizer_access(text, text, text, text) from public, anon, authenticated;
revoke all on function public.resubmit_community_for_review() from public, anon, authenticated;
revoke all on function public.review_community(uuid, text) from public, anon, authenticated;
grant execute on function public.request_organizer_access(text, text, text, text) to authenticated;
grant execute on function public.review_community(uuid, text) to authenticated;
