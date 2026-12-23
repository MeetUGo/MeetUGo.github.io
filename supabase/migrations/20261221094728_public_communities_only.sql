-- Alpha 0.2 exposes public communities and plans only. Private groups/invitations are not implemented.
-- Enforce the approved visibility boundary in the database as well as the UI.

alter table public.communities
  add constraint communities_alpha_public_visibility_check
  check (visibility = 'public');

drop policy if exists communities_create_as_organizer on public.communities;
create policy communities_create_as_organizer
  on public.communities for insert to authenticated
  with check (
    created_by = auth.uid()
    and visibility = 'public'
    and public.current_account_role() in ('organizer', 'admin')
  );

drop policy if exists communities_update_as_manager on public.communities;
create policy communities_update_as_manager
  on public.communities for update to authenticated
  using (public.can_manage_community(id))
  with check (
    public.can_manage_community(id)
    and visibility = 'public'
  );
