-- Plan owners and community managers can move a community activity only when
-- the existing plans UPDATE policy allows access to both old and new communities.
grant update (community_id) on public.plans to authenticated;
