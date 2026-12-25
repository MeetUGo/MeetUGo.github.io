-- Scoped manager invitations. Existing organizers/admins retain their current full
-- manager access; delegations are separate, narrow capabilities enforced by RLS/RPCs.

create table public.manager_invitations (
  id uuid primary key default gen_random_uuid(),
  scope_type text not null check (scope_type in ('community', 'activity')),
  community_id uuid not null references public.communities (id) on delete cascade,
  plan_id uuid references public.plans (id) on delete cascade,
  invitee_email_normalized text,
  invitee_user_id uuid references auth.users (id) on delete cascade,
  delegate_community_id uuid references public.communities (id) on delete cascade,
  permissions text[] not null,
  invited_by uuid not null references auth.users (id) on delete cascade,
  accepted_by_user_id uuid references auth.users (id) on delete set null,
  status text not null default 'pending' check (status in ('pending', 'active', 'revoked')),
  invite_token_hash text not null check (invite_token_hash ~ '^[0-9a-f]{32}$'),
  created_at timestamptz not null default now(),
  accepted_at timestamptz,
  expires_at timestamptz not null default (now() + interval '30 days'),
  revoked_at timestamptz,
  revoked_by_user_id uuid references auth.users (id) on delete set null,
  constraint manager_invitations_recipient_check check (
    (invitee_email_normalized is not null and delegate_community_id is null)
    or (invitee_email_normalized is null and delegate_community_id is not null)
  ),
  constraint manager_invitations_scope_check check (
    (
      scope_type = 'community'
      and plan_id is null
      and delegate_community_id is null
      and invitee_email_normalized is not null
      and cardinality(permissions) between 1 and 7
      and permissions <@ array[
        'edit_community', 'manage_members', 'manage_activities', 'view_rsvps',
        'manage_tools', 'manage_polls', 'manage_checkin'
      ]::text[]
    )
    or (
      scope_type = 'activity'
      and plan_id is not null
      and cardinality(permissions) between 1 and 4
      and permissions <@ array[
        'edit_activity', 'view_rsvps', 'manage_polls', 'manage_checkin'
      ]::text[]
    )
  ),
  constraint manager_invitations_acceptance_check check (
    (status = 'pending' and accepted_at is null and accepted_by_user_id is null)
    or (status = 'active' and accepted_at is not null)
    or status = 'revoked'
  ),
  constraint manager_invitations_recipient_identity_check check (
    delegate_community_id is null or invitee_user_id is null
  ),
  constraint manager_invitations_expiry_check check (expires_at > created_at)
);

create index manager_invitations_scope_status_idx
  on public.manager_invitations (community_id, scope_type, plan_id, status, expires_at);
create index manager_invitations_invitee_user_idx
  on public.manager_invitations (invitee_user_id, status, expires_at)
  where invitee_user_id is not null;
create index manager_invitations_delegate_community_idx
  on public.manager_invitations (delegate_community_id, status, expires_at)
  where delegate_community_id is not null;
create unique index manager_invitations_live_email_scope_idx
  on public.manager_invitations (
    scope_type,
    community_id,
    coalesce(plan_id, '00000000-0000-0000-0000-000000000000'::uuid),
    invitee_email_normalized
  )
  where invitee_email_normalized is not null and status in ('pending', 'active');
create unique index manager_invitations_live_community_scope_idx
  on public.manager_invitations (
    scope_type,
    community_id,
    coalesce(plan_id, '00000000-0000-0000-0000-000000000000'::uuid),
    delegate_community_id
  )
  where delegate_community_id is not null and status in ('pending', 'active');

alter table public.manager_invitations enable row level security;
revoke all on table public.manager_invitations from public, anon, authenticated;

create or replace function public.has_community_manager_access(target_community_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select auth.uid() is not null and (
    public.can_manage_community(target_community_id)
    or exists (
      select 1
      from public.manager_invitations as invitation
      join public.communities as source_community on source_community.id = invitation.community_id
      left join public.communities as delegate_community on delegate_community.id = invitation.delegate_community_id
      where invitation.community_id = target_community_id
        and (
          source_community.status = 'active'
          or (
            invitation.scope_type = 'community'
            and 'edit_community' = any(invitation.permissions)
            and source_community.status in ('pending', 'declined')
          )
        )
        and invitation.status = 'active'
        and invitation.expires_at > now()
        and (
          invitation.invitee_user_id = auth.uid()
          or (
            invitation.delegate_community_id is not null
            and delegate_community.status = 'active'
            and public.can_manage_community(invitation.delegate_community_id)
          )
        )
    )
  );
$$;

create or replace function public.can_manage_community_permission(
  target_community_id uuid,
  required_permission text
)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select auth.uid() is not null
    and required_permission = any(array[
      'edit_community', 'manage_members', 'manage_activities', 'view_rsvps',
      'manage_tools', 'manage_polls', 'manage_checkin'
    ]::text[])
    and (
      public.can_manage_community(target_community_id)
      or exists (
        select 1
        from public.manager_invitations as invitation
        join public.communities as source_community on source_community.id = invitation.community_id
        where invitation.scope_type = 'community'
          and invitation.community_id = target_community_id
          and (
            source_community.status = 'active'
            or (
              required_permission = 'edit_community'
              and source_community.status in ('pending', 'declined')
            )
          )
          and invitation.status = 'active'
          and invitation.expires_at > now()
          and invitation.invitee_user_id = auth.uid()
          and required_permission = any(invitation.permissions)
      )
    );
$$;

create or replace function public.can_manage_activity_permission(
  target_plan_id uuid,
  target_community_id uuid,
  required_permission text
)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select auth.uid() is not null
    and required_permission = any(array[
      'edit_activity', 'view_rsvps', 'manage_polls', 'manage_checkin'
    ]::text[])
    and (
      public.can_manage_community(target_community_id)
      or exists (
        select 1
        from public.manager_invitations as invitation
        join public.communities as source_community on source_community.id = invitation.community_id
        left join public.communities as delegate_community on delegate_community.id = invitation.delegate_community_id
        where invitation.community_id = target_community_id
          and source_community.status = 'active'
          and invitation.status = 'active'
          and invitation.expires_at > now()
          and (
            invitation.invitee_user_id = auth.uid()
            or (
              invitation.delegate_community_id is not null
              and delegate_community.status = 'active'
              and public.can_manage_community(invitation.delegate_community_id)
            )
          )
          and (
            (
              invitation.scope_type = 'community'
              and (
                required_permission = any(invitation.permissions)
                or (
                  required_permission = 'edit_activity'
                  and 'manage_activities' = any(invitation.permissions)
                )
              )
            )
            or (
              invitation.scope_type = 'activity'
              and invitation.plan_id = target_plan_id
              and required_permission = any(invitation.permissions)
            )
          )
      )
    );
$$;

create or replace function public.can_access_managed_activity(
  target_plan_id uuid,
  target_community_id uuid
)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select auth.uid() is not null and (
    public.can_manage_community(target_community_id)
    or public.can_manage_activity_permission(target_plan_id, target_community_id, 'edit_activity')
    or public.can_manage_activity_permission(target_plan_id, target_community_id, 'view_rsvps')
    or public.can_manage_activity_permission(target_plan_id, target_community_id, 'manage_polls')
    or public.can_manage_activity_permission(target_plan_id, target_community_id, 'manage_checkin')
  );
$$;

revoke all on function public.has_community_manager_access(uuid) from public, anon, authenticated;
revoke all on function public.can_manage_community_permission(uuid, text) from public, anon, authenticated;
revoke all on function public.can_manage_activity_permission(uuid, uuid, text) from public, anon, authenticated;
revoke all on function public.can_access_managed_activity(uuid, uuid) from public, anon, authenticated;
grant execute on function public.has_community_manager_access(uuid) to anon, authenticated;
grant execute on function public.can_manage_community_permission(uuid, text) to authenticated;
grant execute on function public.can_manage_activity_permission(uuid, uuid, text) to authenticated;
grant execute on function public.can_access_managed_activity(uuid, uuid) to anon, authenticated;

create or replace function public.create_manager_invitation(
  p_scope_type text,
  p_community_id uuid,
  p_plan_id uuid,
  p_invitee_email text,
  p_delegate_community_id uuid,
  p_permissions text[],
  p_token uuid
)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  source_community_id uuid;
  source_community_status text;
  source_plan_status text;
  target_community_status text;
  normalized_email text;
  inviter_email text;
  allowed_permissions text[];
  unique_permission_count integer;
  new_invitation_id uuid;
begin
  if auth.uid() is null then
    raise exception 'Authentication required' using errcode = '42501';
  end if;
  if p_token is null then
    raise exception 'Invitation token is required' using errcode = '22023';
  end if;
  if p_scope_type is null or p_scope_type not in ('community', 'activity') then
    raise exception 'Invitation scope must be community or activity' using errcode = '22023';
  end if;
  if p_permissions is null or cardinality(p_permissions) < 1 then
    raise exception 'Select at least one permission' using errcode = '22023';
  end if;
  select count(distinct selected.permission)::integer into unique_permission_count
  from unnest(p_permissions) as selected(permission);
  if unique_permission_count <> cardinality(p_permissions) then
    raise exception 'Duplicate permissions are not allowed' using errcode = '22023';
  end if;

  if p_scope_type = 'community' then
    if p_community_id is null or p_plan_id is not null or p_delegate_community_id is not null then
      raise exception 'Community invitations require a community and an individual email' using errcode = '22023';
    end if;
    allowed_permissions := array[
      'edit_community', 'manage_members', 'manage_activities', 'view_rsvps',
      'manage_tools', 'manage_polls', 'manage_checkin'
    ]::text[];
    select community.status
      into source_community_status
    from public.communities as community
    where community.id = p_community_id
    for key share;
    if not found or source_community_status <> 'active'
      or not public.can_manage_community(p_community_id) then
      raise exception 'Only an active community manager can invite community managers' using errcode = '42501';
    end if;
    source_community_id := p_community_id;
  else
    if p_plan_id is null then
      raise exception 'Activity invitations require an activity' using errcode = '22023';
    end if;
    allowed_permissions := array[
      'edit_activity', 'view_rsvps', 'manage_polls', 'manage_checkin'
    ]::text[];
    select plan.community_id, plan.status, community.status
      into source_community_id, source_plan_status, source_community_status
    from public.plans as plan
    join public.communities as community on community.id = plan.community_id
    where plan.id = p_plan_id
    for key share of plan, community;
    if not found or source_plan_status <> 'published' or source_community_status <> 'active' then
      raise exception 'Published activity in an active community not found' using errcode = 'P0002';
    end if;
    if p_community_id is not null and p_community_id <> source_community_id then
      raise exception 'Activity does not belong to that community' using errcode = '22023';
    end if;
  end if;

  if not p_permissions <@ allowed_permissions then
    raise exception 'One or more permissions are not available for this invitation scope' using errcode = '22023';
  end if;

  if p_scope_type = 'activity'
    and not public.can_manage_community(source_community_id) then
    raise exception 'Only a full community manager can invite activity delegates' using errcode = '42501';
  end if;

  normalized_email := lower(btrim(coalesce(p_invitee_email, '')));
  if p_delegate_community_id is null then
    if normalized_email = '' or char_length(normalized_email) > 254
      or normalized_email !~ '^[^[:space:]@]+@[^[:space:]@]+\.[^[:space:]@]+$' then
      raise exception 'Enter a valid invitee email address' using errcode = '22023';
    end if;
    if p_scope_type = 'activity' and p_community_id is not null and p_community_id <> source_community_id then
      raise exception 'Invalid activity community' using errcode = '22023';
    end if;
    select lower(account.email) into inviter_email
    from auth.users as account
    where account.id = auth.uid();
    if normalized_email = coalesce(inviter_email, '') then
      raise exception 'You cannot invite your own email address' using errcode = '22023';
    end if;
  else
    if p_scope_type <> 'activity' or coalesce(btrim(p_invitee_email), '') <> ''
      or p_delegate_community_id = source_community_id then
      raise exception 'Only a different community can be invited to co-manage an activity' using errcode = '22023';
    end if;
    select community.status into target_community_status
    from public.communities as community
    where community.id = p_delegate_community_id;
    if target_community_status is distinct from 'active' then
      raise exception 'Only an active community can be invited' using errcode = '22023';
    end if;
    normalized_email := null;
  end if;

  update public.manager_invitations
  set status = 'revoked',
      revoked_at = now(),
      revoked_by_user_id = auth.uid()
  where scope_type = p_scope_type
    and community_id = source_community_id
    and plan_id is not distinct from p_plan_id
    and status in ('pending', 'active')
    and expires_at <= now()
    and (
      (p_delegate_community_id is null and invitee_email_normalized = normalized_email)
      or (p_delegate_community_id is not null and delegate_community_id = p_delegate_community_id)
    );

  insert into public.manager_invitations (
    scope_type, community_id, plan_id, invitee_email_normalized,
    delegate_community_id, permissions, invited_by, invite_token_hash
  ) values (
    p_scope_type, source_community_id, p_plan_id, normalized_email,
    p_delegate_community_id, p_permissions, auth.uid(), md5(p_token::text)
  ) returning id into new_invitation_id;

  return new_invitation_id;
exception
  when unique_violation then
    raise exception 'An invitation for this recipient and scope is already pending or active' using errcode = '23505';
end;
$$;

create or replace function public.get_manager_invitations()
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  current_email text;
  invitation_rows jsonb;
begin
  if auth.uid() is null then
    raise exception 'Authentication required' using errcode = '42501';
  end if;
  select case when account.email_confirmed_at is not null then lower(account.email) else null end
    into current_email
  from auth.users as account
  where account.id = auth.uid();

  select coalesce(jsonb_agg(jsonb_build_object(
    'id', invitation.id,
    'scope_type', invitation.scope_type,
    'community_id', invitation.community_id,
    'community_name', source_community.name,
    'plan_id', invitation.plan_id,
    'plan_title', plan.title,
    'invitee_email', case
      when invitation.invited_by = auth.uid()
        or source_community.created_by = auth.uid()
        or public.can_manage_community(invitation.community_id)
        or invitation.invitee_user_id = auth.uid()
        or invitation.invitee_email_normalized = current_email
      then invitation.invitee_email_normalized
      else null
    end,
    'delegate_community_id', invitation.delegate_community_id,
    'delegate_community_name', delegate_community.name,
    'permissions', invitation.permissions,
    'status', case
      when invitation.status in ('pending', 'active') and invitation.expires_at <= now() then 'expired'
      else invitation.status
    end,
    'invited_by', invitation.invited_by,
    'created_at', invitation.created_at,
    'accepted_at', invitation.accepted_at,
    'expires_at', invitation.expires_at,
    'applies_to_me', invitation.status = 'active'
      and invitation.expires_at > now()
      and (
        invitation.invitee_user_id = auth.uid()
        or (
          invitation.delegate_community_id is not null
          and delegate_community.status = 'active'
          and public.can_manage_community(invitation.delegate_community_id)
        )
      ),
    'can_revoke', invitation.invited_by = auth.uid()
      or public.can_manage_community(invitation.community_id)
  ) order by invitation.created_at desc), '[]'::jsonb)
    into invitation_rows
  from public.manager_invitations as invitation
  join public.communities as source_community on source_community.id = invitation.community_id
  left join public.plans as plan on plan.id = invitation.plan_id
  left join public.communities as delegate_community on delegate_community.id = invitation.delegate_community_id
  where invitation.invited_by = auth.uid()
    or source_community.created_by = auth.uid()
    or invitation.invitee_user_id = auth.uid()
    or (current_email is not null and invitation.invitee_email_normalized = current_email)
    or public.can_manage_community(invitation.community_id)
    or (
      invitation.delegate_community_id is not null
      and delegate_community.status = 'active'
      and public.can_manage_community(invitation.delegate_community_id)
    );

  return invitation_rows;
end;
$$;

create or replace function public.accept_manager_invitation(
  p_invitation_id uuid,
  p_token uuid
)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  invitation public.manager_invitations%rowtype;
  verified_email text;
begin
  if auth.uid() is null then
    raise exception 'Authentication required' using errcode = '42501';
  end if;
  if p_invitation_id is null or p_token is null then
    raise exception 'Invitation is invalid or expired' using errcode = 'P0002';
  end if;

  select stored_invitation.* into invitation
  from public.manager_invitations as stored_invitation
  where stored_invitation.id = p_invitation_id
    and stored_invitation.invite_token_hash = md5(p_token::text)
  for update;
  if not found then
    raise exception 'Invitation is invalid or expired' using errcode = 'P0002';
  end if;

  if invitation.scope_type = 'community' then
    if not exists (
      select 1 from public.communities as community
      where community.id = invitation.community_id
        and (
          community.status = 'active'
          or (
            community.status in ('pending', 'declined')
            and 'edit_community' = any(invitation.permissions)
          )
        )
    ) then
      raise exception 'Community invitation is no longer available' using errcode = 'P0002';
    end if;
  elsif not exists (
    select 1
    from public.plans as plan
    join public.communities as community on community.id = plan.community_id
    where plan.id = invitation.plan_id
      and plan.status = 'published'
      and community.id = invitation.community_id
      and community.status = 'active'
  ) then
    raise exception 'Activity invitation is no longer available' using errcode = 'P0002';
  end if;

  if invitation.delegate_community_id is not null and not exists (
    select 1 from public.communities as delegate_community
    where delegate_community.id = invitation.delegate_community_id
      and delegate_community.status = 'active'
  ) then
    raise exception 'The invited community is no longer active' using errcode = 'P0002';
  end if;

  if invitation.status = 'active' and invitation.expires_at > now() then
    if invitation.invitee_user_id = auth.uid()
      or (
        invitation.delegate_community_id is not null
        and public.can_manage_community(invitation.delegate_community_id)
      ) then
      return jsonb_build_object(
        'id', invitation.id,
        'scope_type', invitation.scope_type,
        'community_id', invitation.community_id,
        'plan_id', invitation.plan_id
      );
    end if;
    raise exception 'This invitation belongs to another account or community' using errcode = '42501';
  end if;

  if invitation.status <> 'pending' or invitation.expires_at <= now() then
    raise exception 'Invitation is invalid or expired' using errcode = 'P0002';
  end if;

  if invitation.invitee_email_normalized is not null then
    select lower(account.email) into verified_email
    from auth.users as account
    where account.id = auth.uid() and account.email_confirmed_at is not null;
    if coalesce(verified_email, '') = '' or verified_email <> invitation.invitee_email_normalized then
      raise exception 'Sign in with the verified email address that received this invitation' using errcode = '42501';
    end if;
    update public.manager_invitations
    set status = 'active',
        invitee_user_id = auth.uid(),
        accepted_by_user_id = auth.uid(),
        accepted_at = now()
    where id = invitation.id and status = 'pending';
  else
    if invitation.delegate_community_id is null
      or not public.can_manage_community(invitation.delegate_community_id) then
      raise exception 'A manager of the invited community must accept this invitation' using errcode = '42501';
    end if;
    update public.manager_invitations
    set status = 'active',
        accepted_by_user_id = auth.uid(),
        accepted_at = now()
    where id = invitation.id and status = 'pending';
  end if;

  return jsonb_build_object(
    'id', invitation.id,
    'scope_type', invitation.scope_type,
    'community_id', invitation.community_id,
    'plan_id', invitation.plan_id
  );
end;
$$;

create or replace function public.revoke_manager_invitation(p_invitation_id uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  invitation public.manager_invitations%rowtype;
begin
  if auth.uid() is null then
    raise exception 'Authentication required' using errcode = '42501';
  end if;
  select stored_invitation.* into invitation
  from public.manager_invitations as stored_invitation
  where stored_invitation.id = p_invitation_id
  for update;
  if not found then
    raise exception 'Invitation not found' using errcode = 'P0002';
  end if;
  if invitation.invited_by <> auth.uid()
    and not public.can_manage_community(invitation.community_id) then
    raise exception 'You cannot revoke this manager invitation' using errcode = '42501';
  end if;
  if invitation.status in ('pending', 'active') then
    update public.manager_invitations
    set status = 'revoked',
        revoked_at = now(),
        revoked_by_user_id = auth.uid()
    where id = invitation.id;
  end if;
end;
$$;

revoke all on function public.create_manager_invitation(text, uuid, uuid, text, uuid, text[], uuid) from public, anon, authenticated;
revoke all on function public.get_manager_invitations() from public, anon, authenticated;
revoke all on function public.accept_manager_invitation(uuid, uuid) from public, anon, authenticated;
revoke all on function public.revoke_manager_invitation(uuid) from public, anon, authenticated;
grant execute on function public.create_manager_invitation(text, uuid, uuid, text, uuid, text[], uuid) to authenticated;
grant execute on function public.get_manager_invitations() to authenticated;
grant execute on function public.accept_manager_invitation(uuid, uuid) to authenticated;
grant execute on function public.revoke_manager_invitation(uuid) to authenticated;

create or replace function public.guard_manager_activity_transfer()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.community_id is distinct from old.community_id
    and not (
      public.can_manage_community_permission(old.community_id, 'manage_activities')
      and public.can_manage_community_permission(new.community_id, 'manage_activities')
    ) then
    raise exception 'Only community activity managers can move an activity between communities' using errcode = '42501';
  end if;
  return new;
end;
$$;

create or replace function public.revoke_manager_activity_transfer_grants()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.community_id is distinct from old.community_id then
    update public.manager_invitations
    set status = 'revoked',
        revoked_at = now(),
        revoked_by_user_id = auth.uid()
    where scope_type = 'activity'
      and plan_id = new.id
      and status in ('pending', 'active');
  end if;
  return new;
end;
$$;

revoke all on function public.guard_manager_activity_transfer() from public, anon, authenticated;
revoke all on function public.revoke_manager_activity_transfer_grants() from public, anon, authenticated;
drop trigger if exists plans_guard_manager_activity_transfer on public.plans;
create trigger plans_guard_manager_activity_transfer
before update of community_id on public.plans
for each row execute function public.guard_manager_activity_transfer();
drop trigger if exists plans_revoke_manager_activity_transfer_grants on public.plans;
create trigger plans_revoke_manager_activity_transfer_grants
after update of community_id on public.plans
for each row execute function public.revoke_manager_activity_transfer_grants();

-- Community-level capabilities are deliberately separate. A delegate with access to
-- one activity cannot see or mutate another activity by changing its identifier.
drop policy if exists communities_read_public_or_member on public.communities;
create policy communities_read_public_or_member
  on public.communities for select to anon, authenticated
  using (
    (status = 'active' and (visibility = 'public' or public.is_community_member(id)))
    or public.has_community_manager_access(id)
  );

drop policy if exists communities_update_as_manager on public.communities;
create policy communities_update_as_manager
  on public.communities for update to authenticated
  using (public.can_manage_community_permission(id, 'edit_community'))
  with check (public.can_manage_community_permission(id, 'edit_community'));

-- Community state transitions belong to review_community(), which checks admin role.
-- Do not let a community editor set its own status directly through the table API.
revoke update(status) on public.communities from authenticated;

drop policy if exists community_members_read_self_or_manager on public.community_members;
create policy community_members_read_self_or_manager
  on public.community_members for select to authenticated
  using (
    user_id = auth.uid()
    or public.can_manage_community_permission(community_id, 'manage_members')
  );

drop policy if exists community_members_leave_or_remove_member on public.community_members;
create policy community_members_leave_or_remove_member
  on public.community_members for delete to authenticated
  using (
    (user_id = auth.uid() and role = 'member')
    or (role = 'member' and public.can_manage_community_permission(community_id, 'manage_members'))
  );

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
            community.visibility = 'public'
            or public.is_community_member(community.id)
          )
      )
    )
  );

drop policy if exists plans_create_by_community_manager on public.plans;
create policy plans_create_by_community_manager
  on public.plans for insert to authenticated
  with check (
    created_by = auth.uid()
    and public.can_manage_community_permission(community_id, 'manage_activities')
    and exists (
      select 1 from public.communities as community
      where community.id = community_id and community.status = 'active'
    )
  );

drop policy if exists plans_update_by_community_manager on public.plans;
create policy plans_update_by_community_manager
  on public.plans for update to authenticated
  using (public.can_manage_activity_permission(id, community_id, 'edit_activity'))
  with check (public.can_manage_activity_permission(id, community_id, 'edit_activity'));

drop policy if exists plans_delete_by_community_manager on public.plans;
create policy plans_delete_by_community_manager
  on public.plans for delete to authenticated
  using (public.can_manage_activity_permission(id, community_id, 'edit_activity'));

drop policy if exists rsvps_read_self_or_community_manager on public.rsvps;
create policy rsvps_read_self_or_community_manager
  on public.rsvps for select to authenticated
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

drop policy if exists community_tool_installations_read_manager on public.community_tool_installations;
create policy community_tool_installations_read_manager
  on public.community_tool_installations for select to authenticated
  using (
    public.can_manage_community_permission(community_id, 'manage_tools')
    or public.can_manage_community_permission(community_id, 'manage_polls')
    or exists (
      select 1 from public.plans as plan
      where plan.community_id = community_tool_installations.community_id
        and public.can_manage_activity_permission(plan.id, plan.community_id, 'manage_polls')
    )
  );

drop policy if exists activity_checkin_sessions_read_manager on public.activity_checkin_sessions;
create policy activity_checkin_sessions_read_manager
  on public.activity_checkin_sessions for select to authenticated
  using (
    exists (
      select 1 from public.plans as plan
      where plan.id = activity_checkin_sessions.plan_id
        and public.can_manage_activity_permission(plan.id, plan.community_id, 'manage_checkin')
    )
  );

drop policy if exists activity_checkins_read_self_or_manager on public.activity_checkins;
create policy activity_checkins_read_self_or_manager
  on public.activity_checkins for select to authenticated
  using (
    user_id = auth.uid()
    or exists (
      select 1 from public.plans as plan
      where plan.id = activity_checkins.plan_id
        and public.can_manage_activity_permission(plan.id, plan.community_id, 'manage_checkin')
    )
  );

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
        public.is_community_member(community.id)
        or public.can_manage_activity_permission(plan.id, plan.community_id, 'manage_polls')
      )
  );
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
  if not public.can_manage_community_permission(p_community_id, 'manage_tools') then
    raise exception 'Tool-installation permission required' using errcode = '42501';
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
  if selected_community_id is null
    or not public.can_manage_activity_permission(p_plan_id, selected_community_id, 'manage_polls') then
    raise exception 'Poll-management permission required for this activity' using errcode = '42501';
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
        'can_manage', public.can_manage_activity_permission(plan.id, plan.community_id, 'manage_polls'),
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

create or replace function public.close_activity_poll(p_poll_id uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  selected_plan_id uuid;
  selected_community_id uuid;
begin
  if auth.uid() is null then
    raise exception 'Authentication required' using errcode = '42501';
  end if;
  select poll.plan_id, plan.community_id
    into selected_plan_id, selected_community_id
  from public.activity_polls as poll
  join public.plans as plan on plan.id = poll.plan_id
  where poll.id = p_poll_id
  for update of poll;
  if selected_plan_id is null or selected_community_id is null
    or not public.can_manage_activity_permission(selected_plan_id, selected_community_id, 'manage_polls') then
    raise exception 'Poll-management permission required' using errcode = '42501';
  end if;
  update public.activity_polls
  set status = 'closed', closed_at = coalesce(closed_at, now())
  where id = p_poll_id and status = 'open';
end;
$$;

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
  if not public.can_manage_activity_permission(p_plan_id, selected_community_id, 'manage_checkin') then
    raise exception 'Check-in management permission required' using errcode = '42501';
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
  if selected_community_id is null
    or not public.can_manage_activity_permission(p_plan_id, selected_community_id, 'manage_checkin') then
    raise exception 'Check-in management permission required' using errcode = '42501';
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

  can_manage := public.can_manage_activity_permission(p_plan_id, selected_community_id, 'manage_checkin');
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
  if not public.can_manage_activity_permission(p_plan_id, selected_community_id, 'manage_checkin') then
    raise exception 'Check-in management permission required' using errcode = '42501';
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
  if selected_community_id is null
    or not public.can_manage_activity_permission(p_plan_id, selected_community_id, 'manage_checkin') then
    raise exception 'Check-in management permission required' using errcode = '42501';
  end if;
  delete from public.activity_checkins
  where plan_id = p_plan_id and user_id = p_user_id;
end;
$$;

create or replace function public.get_community_manager_roster(target_community_id uuid)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  member_rows jsonb;
begin
  if auth.uid() is null then
    raise exception 'Authentication required' using errcode = '42501';
  end if;
  if target_community_id is null
    or not public.can_manage_community_permission(target_community_id, 'manage_members') then
    raise exception 'Member-management permission required for this community' using errcode = '42501';
  end if;

  select coalesce(jsonb_agg(jsonb_build_object(
    'user_id', member.user_id,
    'display_name', coalesce(nullif(btrim(profile.display_name), ''), 'MeetUGo member'),
    'role', member.role,
    'joined_at', member.joined_at,
    'can_remove', member.role = 'member'
  ) order by lower(coalesce(profile.display_name, 'MeetUGo member')), member.joined_at), '[]'::jsonb)
    into member_rows
  from public.community_members as member
  left join public.profiles as profile on profile.id = member.user_id
  where member.community_id = target_community_id;

  return member_rows;
end;
$$;

create or replace function public.get_activity_rsvps(target_plan_id uuid)
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  selected_community_id uuid;
  response_rows jsonb;
begin
  if auth.uid() is null then
    raise exception 'Authentication required' using errcode = '42501';
  end if;
  select plan.community_id into selected_community_id
  from public.plans as plan
  join public.communities as community on community.id = plan.community_id
  where plan.id = target_plan_id
    and plan.status = 'published'
    and community.status = 'active';
  if selected_community_id is null
    or not public.can_manage_activity_permission(target_plan_id, selected_community_id, 'view_rsvps') then
    raise exception 'RSVP-view permission required for this activity' using errcode = '42501';
  end if;

  select coalesce(jsonb_agg(jsonb_build_object(
    'user_id', response.user_id,
    'display_name', coalesce(nullif(btrim(profile.display_name), ''), 'MeetUGo member'),
    'intent', response.intent,
    'updated_at', response.updated_at
  ) order by lower(coalesce(profile.display_name, 'MeetUGo member')), response.updated_at), '[]'::jsonb)
    into response_rows
  from public.rsvps as response
  left join public.profiles as profile on profile.id = response.user_id
  where response.plan_id = target_plan_id;

  return response_rows;
end;
$$;

revoke all on function public.get_community_manager_roster(uuid) from public, anon, authenticated;
revoke all on function public.get_activity_rsvps(uuid) from public, anon, authenticated;
grant execute on function public.get_community_manager_roster(uuid) to authenticated;
grant execute on function public.get_activity_rsvps(uuid) to authenticated;

-- CREATE OR REPLACE preserves the existing authenticated-only RPC grants. Ensure the
-- new helpers stay callable by policies and all invitation writes remain RPC-only.
