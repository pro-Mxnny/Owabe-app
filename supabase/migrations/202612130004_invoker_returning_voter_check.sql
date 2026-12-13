-- Let a browser ask whether it has already voted without using SECURITY DEFINER.
-- The only vote rows visible to an API request are those matching its server-attached
-- x-voter-id header, which is sourced from the HttpOnly cookie.

drop function if exists public.has_voted(uuid, uuid);

create policy "Browsers can read only their own vote"
  on public.votes for select to anon, authenticated
  using (
    voter_id::text = coalesce(
      (nullif(current_setting('request.headers', true), '')::json ->> 'x-voter-id'),
      ''
    )
  );

grant select on public.votes to anon, authenticated;

create or replace function public.has_voted(p_poll_id uuid)
returns boolean
language sql
stable
security invoker
set search_path = ''
as $$
  select exists (
    select 1
    from public.votes
    where poll_id = p_poll_id
  );
$$;

revoke all on function public.has_voted(uuid) from public, anon, authenticated;
grant execute on function public.has_voted(uuid) to anon, authenticated;
