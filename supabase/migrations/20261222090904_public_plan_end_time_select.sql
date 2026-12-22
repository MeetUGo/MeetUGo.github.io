-- Public activity cards already expose the scheduled start. Allow their matching end column through the same column-level grant model.
grant select (ends_at) on public.plans to anon, authenticated;

notify pgrst, 'reload schema';
