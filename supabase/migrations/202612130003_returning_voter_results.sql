-- Allow a browser with its HttpOnly voter cookie to discover its own prior vote
-- without granting it SELECT access to raw vote rows.
create or replace function public.has_voted(p_poll_id uuid, p_voter_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
    from public.votes
    where poll_id = p_poll_id
      and voter_id = p_voter_id
  );
$$;

revoke all on function public.has_voted(uuid, uuid) from public, anon, authenticated;
grant execute on function public.has_voted(uuid, uuid) to anon, authenticated;

-- Use a table alias for the atomic aggregate increment.
create or replace function public.publish_poll_vote_event()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.poll_option_totals as totals (poll_id, option_id, votes)
  values (new.poll_id, new.option_id, 1)
  on conflict (option_id, poll_id)
  do update set votes = totals.votes + 1;

  insert into public.poll_vote_events (poll_id) values (new.poll_id);
  return new;
end;
$$;

revoke all on function public.publish_poll_vote_event() from public, anon, authenticated;
