-- Owambe Polls: secure polling, aggregate results and privacy-safe realtime.
create table public.polls (
 id uuid primary key default gen_random_uuid(),
 owner_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
 code text not null unique default lower(substr(replace(gen_random_uuid()::text,'-',''),1,8)),
 question text not null check(char_length(btrim(question)) between 1 and 120),
 is_open boolean not null default true,
 created_at timestamptz not null default now()
);
create index polls_owner_created_idx on public.polls(owner_id,created_at desc);

create table public.options (
 id uuid primary key default gen_random_uuid(),
 poll_id uuid not null references public.polls(id) on delete cascade,
 label text not null check(char_length(btrim(label)) between 1 and 60),
 position integer not null default 0 check(position between 0 and 5),
 media_url text,
 thumbnail_url text,
 constraint options_id_poll_unique unique(id,poll_id),
 constraint options_media_https check(media_url is null or media_url ~ '^https://'),
 constraint options_thumb_https check(thumbnail_url is null or thumbnail_url ~ '^https://')
);
create index options_poll_idx on public.options(poll_id);
create unique index options_unique_label_per_poll on public.options(poll_id,lower(label));

create table public.votes (
 id uuid primary key default gen_random_uuid(),
 poll_id uuid not null references public.polls(id) on delete cascade,
 option_id uuid not null,
 voter_id uuid not null,
 created_at timestamptz not null default now(),
 constraint votes_one_per_browser unique(poll_id,voter_id),
 constraint votes_option_belongs_to_poll foreign key(option_id,poll_id)
  references public.options(id,poll_id) on delete cascade
);
create index votes_option_idx on public.votes(option_id);
create index votes_poll_idx on public.votes(poll_id);

alter table public.polls enable row level security;
alter table public.options enable row level security;
alter table public.votes enable row level security;

create policy "Public can read polls" on public.polls for select to anon,authenticated using(true);
create policy "Hosts create their polls" on public.polls for insert to authenticated with check((select auth.uid())=owner_id);
create policy "Hosts update their polls" on public.polls for update to authenticated using((select auth.uid())=owner_id) with check((select auth.uid())=owner_id);
create policy "Hosts delete their polls" on public.polls for delete to authenticated using((select auth.uid())=owner_id);

create policy "Public can read options" on public.options for select to anon,authenticated using(true);
create policy "Hosts add options to owned polls" on public.options for insert to authenticated
 with check(exists(select 1 from public.polls p where p.id=poll_id and p.owner_id=(select auth.uid())));
create policy "Hosts update options in owned polls" on public.options for update to authenticated
 using(exists(select 1 from public.polls p where p.id=poll_id and p.owner_id=(select auth.uid())))
 with check(exists(select 1 from public.polls p where p.id=poll_id and p.owner_id=(select auth.uid())));
create policy "Hosts delete options in owned polls" on public.options for delete to authenticated
 using(exists(select 1 from public.polls p where p.id=poll_id and p.owner_id=(select auth.uid())));

-- Public clients can insert, but cannot select vote rows or discover voter identifiers.
create policy "Guests can vote in open polls" on public.votes for insert to anon,authenticated
 with check(
  exists(select 1 from public.polls p where p.id=poll_id and p.is_open=true)
  and exists(select 1 from public.options o where o.id=option_id and o.poll_id=poll_id)
 );

-- Guard direct API inserts as well as the host UI: max six options per poll.
create or replace function public.enforce_poll_option_limit()
returns trigger language plpgsql security invoker set search_path=''
as $$
begin
 if (select count(*) from public.options where poll_id=new.poll_id)>=6 then
  raise exception 'A poll cannot contain more than six options' using errcode='23514';
 end if;
 return new;
end;
$$;
create trigger options_max_six before insert on public.options
for each row execute function public.enforce_poll_option_limit();

-- Aggregate-only view: no vote IDs, voter IDs, or timestamps are exposed.
-- This is intentionally owner-context so public users can read counts despite votes being write-only.
create or replace view public.poll_results as
select p.id as poll_id,o.id as option_id,o.label,o.position,count(v.id)::bigint as votes
from public.polls p join public.options o on o.poll_id=p.id
left join public.votes v on v.option_id=o.id and v.poll_id=p.id
group by p.id,o.id,o.label,o.position;
grant select on public.poll_results to anon,authenticated;

-- Sanitised Realtime signal table: only poll_id and event timestamp are public.
create table public.poll_vote_events(
 id bigint generated always as identity primary key,
 poll_id uuid not null references public.polls(id) on delete cascade,
 created_at timestamptz not null default now()
);
alter table public.poll_vote_events enable row level security;
create policy "Public can receive safe poll events" on public.poll_vote_events for select to anon,authenticated using(true);
grant select on public.poll_vote_events to anon,authenticated;

create or replace function public.publish_poll_vote_event()
returns trigger language plpgsql security definer set search_path=''
as $$ begin insert into public.poll_vote_events(poll_id) values(new.poll_id); return new; end; $$;
revoke all on function public.publish_poll_vote_event() from public,anon,authenticated;
create trigger votes_publish_safe_event after insert on public.votes
for each row execute function public.publish_poll_vote_event();

-- All poll + option inserts happen atomically and remain subject to the caller's RLS.
create or replace function public.create_poll_with_options(p_question text,p_options jsonb)
returns table(id uuid,code text)
language plpgsql security invoker set search_path=''
as $$
declare
 new_poll_id uuid;
 new_code text;
 item jsonb;
 option_pos integer:=0;
 label_text text;
 media_text text;
 thumb_text text;
begin
 if auth.uid() is null then raise exception 'Authentication required' using errcode='42501'; end if;
 if p_question is null or char_length(btrim(p_question)) not between 1 and 120 then
  raise exception 'Invalid question' using errcode='22023';
 end if;
 if p_options is null or jsonb_typeof(p_options)<>'array' or jsonb_array_length(p_options) not between 2 and 6 then
  raise exception 'A poll requires two to six options' using errcode='22023';
 end if;
 insert into public.polls(question) values(btrim(p_question))
 returning public.polls.id,public.polls.code into new_poll_id,new_code;
 for item in select value from jsonb_array_elements(p_options) loop
  label_text:=btrim(item->>'label');
  media_text:=nullif(btrim(item->>'media_url'),'');
  thumb_text:=nullif(btrim(item->>'thumbnail_url'),'');
  if label_text is null or char_length(label_text) not between 1 and 60 then
   raise exception 'Invalid option label' using errcode='22023';
  end if;
  if media_text is not null and media_text !~ '^https://' then
   raise exception 'Media URLs must use HTTPS' using errcode='22023';
  end if;
  insert into public.options(poll_id,label,position,media_url,thumbnail_url)
  values(new_poll_id,label_text,option_pos,media_text,thumb_text);
  option_pos:=option_pos+1;
 end loop;
 return query select new_poll_id,new_code;
end;
$$;
revoke all on function public.create_poll_with_options(text,jsonb) from public,anon;
grant execute on function public.create_poll_with_options(text,jsonb) to authenticated;

grant usage on schema public to anon,authenticated;
-- Restrict public SELECT to fields needed to render polls; owner_id stays host-only.
revoke select on public.polls from anon,authenticated;
grant select(id,code,question,is_open,created_at) on public.polls to anon;
grant select(id,owner_id,code,question,is_open,created_at) on public.polls to authenticated;
grant select on public.options to anon,authenticated;
grant insert,update,delete on public.polls to authenticated;
grant insert,update,delete on public.options to authenticated;
grant insert on public.votes to anon,authenticated;

do $$ begin
 if not exists(select 1 from pg_publication_tables where pubname='supabase_realtime' and schemaname='public' and tablename='poll_vote_events') then
  alter publication supabase_realtime add table public.poll_vote_events;
 end if;
end $$;
