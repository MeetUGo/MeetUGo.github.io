-- Correct email validation to match a literal dot in guest addresses.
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

revoke all on function public.record_guest_friend_scan(uuid, text, text, boolean, text, uuid) from public, anon, authenticated;
grant execute on function public.record_guest_friend_scan(uuid, text, text, boolean, text, uuid) to anon;
notify pgrst, 'reload schema';
