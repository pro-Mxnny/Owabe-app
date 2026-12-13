create index if not exists poll_option_totals_poll_idx
  on public.poll_option_totals (poll_id);

create index if not exists poll_vote_events_poll_idx
  on public.poll_vote_events (poll_id);

create index if not exists votes_option_poll_idx
  on public.votes (option_id, poll_id);
