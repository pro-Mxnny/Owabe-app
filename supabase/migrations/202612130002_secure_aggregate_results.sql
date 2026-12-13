-- Move public aggregate results to an invoker-rights view.
-- A narrow counter table avoids giving guests SELECT access to raw vote records.

create table public.poll_option_totals (
  poll_id uuid not null references public.polls(id) on delete cascade,
  option_id uuid not null,
  votes bigint not null default 0 check (votes >= 0),
  primary key (option_id, poll_id),
  constraint poll_option_totals_option_fk
    foreign key (option_id, poll_id)
    references public.options(id, poll_id) on delete cascade
);

alter table public.poll_option_totals enable row level security;
create policy "Public can read option totals"
  on public.poll_option_totals for select to anon, authenticated using (true);
grant select on public.poll_option_totals to anon, authenticated;

insert into public.poll_option_totals (poll_id, option_id, votes)
select poll_id, id, 0 from public.options
on conflict (option_id, poll_id) do nothing;

create or replace function public.initialize_poll_option_total()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.poll_option_totals (poll_id, option_id, votes)
  values (new.poll_id, new.id, 0)
  on conflict (option_id, poll_id) do nothing;
  return new;
end;
$$;
revoke all on function public.initialize_poll_option_total() from public, anon, authenticated;

create trigger options_initialize_total
after insert on public.options
for each row execute function public.initialize_poll_option_total();

-- Extend the existing privacy-safe event trigger to increment the public counter.
create or replace function public.publish_poll_vote_event()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.poll_option_totals (poll_id, option_id, votes)
  values (new.poll_id, new.option_id, 1)
  on conflict (option_id, poll_id)
  do update set votes = public.poll_option_totals.votes + 1;

  insert into public.poll_vote_events (poll_id) values (new.poll_id);
  return new;
end;
$$;
revoke all on function public.publish_poll_vote_event() from public, anon, authenticated;

drop view public.poll_results;
create view public.poll_results
with (security_invoker = true)
as
select
  p.id as poll_id,
  o.id as option_id,
  o.label,
  o.position,
  coalesce(t.votes, 0)::bigint as votes
from public.polls p
join public.options o on o.poll_id = p.id
left join public.poll_option_totals t
  on t.poll_id = p.id and t.option_id = o.id
order by o.position;

grant select on public.poll_results to anon, authenticated;
