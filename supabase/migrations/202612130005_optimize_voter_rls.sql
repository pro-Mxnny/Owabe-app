drop policy if exists "Browsers can read only their own vote" on public.votes;

create policy "Browsers can read only their own vote"
  on public.votes for select to anon, authenticated
  using (
    voter_id::text = coalesce(
      ((select current_setting('request.headers', true))::json ->> 'x-voter-id'),
      ''
    )
  );
