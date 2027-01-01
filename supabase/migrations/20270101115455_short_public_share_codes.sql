-- Public activity routes use short, stable lookup codes. These 60-bit codes are
-- public identifiers only; link-only activities continue to use the separate
-- 122-bit bearer tokens in activity_share_links.

alter table public.plans
  add column share_code text collate "C" not null
    default pg_catalog.left(
      pg_catalog.translate(
        pg_catalog.encode(extensions.gen_random_bytes(8), 'base64'),
        '+/', '-_'
      ),
      10
    );
alter table public.plans
  add constraint plans_share_code_format_check
    check (share_code ~ '^[A-Za-z0-9_-]{10}$');
create unique index plans_share_code_key on public.plans (share_code);
comment on column public.plans.share_code is
  'Stable 60-bit public route identifier; not an access token.';

alter table public.companion_plans
  add column share_code text collate "C" not null
    default pg_catalog.left(
      pg_catalog.translate(
        pg_catalog.encode(extensions.gen_random_bytes(8), 'base64'),
        '+/', '-_'
      ),
      10
    );
alter table public.companion_plans
  add constraint companion_plans_share_code_format_check
    check (share_code ~ '^[A-Za-z0-9_-]{10}$');
create unique index companion_plans_share_code_key on public.companion_plans (share_code);
comment on column public.companion_plans.share_code is
  'Stable 60-bit public route identifier; not an access token.';

-- Companion events use column-level browser grants; expose the new public
-- identifier without granting access to the remaining protected columns.
grant select (share_code) on public.companion_plans to anon, authenticated;
grant select (share_code) on public.plans to anon, authenticated;

notify pgrst, 'reload schema';
