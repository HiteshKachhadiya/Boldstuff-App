-- Profiles and sips (milestone 0 check: offline sips upload correctly).
-- Each user reads only their own rows. Sips are written only through sync_sips(), which applies the
-- same rules as sipProblem() in @hc/shared and is safe to retry (the id is made on the phone).

create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  name text not null default '' check (char_length(name) <= 40),
  age smallint check (age between 18 and 90),
  gender text check (gender in ('Female', 'Male')),
  weight_kg smallint check (weight_kg between 35 and 140),
  activity text not null default 'moderate' check (activity in ('low', 'moderate', 'high')),
  city text not null default '' check (char_length(city) <= 60),
  conditions text[] not null default '{}',
  wake_min smallint check (wake_min between 0 and 1439),
  first_sip_min smallint check (first_sip_min between 0 and 1439),
  home_min smallint check (home_min between 0 and 1439),
  bed_min smallint check (bed_min between 0 and 1439),
  interval_min smallint check (interval_min between 15 and 240),
  goal_adj_ml integer not null default 0 check (goal_adj_ml between -4000 and 4000),
  sip_ml smallint check (sip_ml between 50 and 250),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.profiles enable row level security;
create policy "read own profile" on public.profiles for select to authenticated
  using (id = (select auth.uid()));
create policy "create own profile" on public.profiles for insert to authenticated
  with check (id = (select auth.uid()));
create policy "update own profile" on public.profiles for update to authenticated
  using (id = (select auth.uid())) with check (id = (select auth.uid()));

create table public.sip_logs (
  id uuid primary key, -- made on the phone
  user_id uuid not null references auth.users (id) on delete cascade,
  ml smallint not null check (ml between 50 and 250),
  source text not null check (source in ('tap', 'manual')),
  bottle_id text,
  at timestamptz not null,
  deleted boolean not null default false,
  received integer not null default 1, -- how many times this id arrived (retries)
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index sip_logs_user_at on public.sip_logs (user_id, at desc);

alter table public.sip_logs enable row level security;
create policy "read own sips" on public.sip_logs for select to authenticated
  using (user_id = (select auth.uid()));
-- No insert/update/delete policies: writes go through sync_sips() only.

-- Upload a batch of sips from the phone. Returns {accepted: [id], rejected: [{id, reason}]}.
-- reason is one of the SipProblem codes in @hc/shared: size, future, too-old, bad-time,
-- plus bad-id, not-yours and delete-too-old.
create function public.sync_sips(items jsonb)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  me uuid := (select auth.uid());
  it jsonb;
  sid uuid;
  v_ml integer;
  v_at timestamptz;
  v_src text;
  v_del boolean;
  ex public.sip_logs;
  accepted jsonb := '[]'::jsonb;
  rejected jsonb := '[]'::jsonb;
  problem text;
begin
  if me is null then
    raise exception 'Sign in first.' using errcode = '42501';
  end if;
  if jsonb_typeof(items) <> 'array' or jsonb_array_length(items) > 200 then
    raise exception 'Send a list of at most 200 sips.';
  end if;

  for it in select * from jsonb_array_elements(items) loop
    problem := null;
    begin
      sid := (it ->> 'id')::uuid;
    exception when others then
      rejected := rejected || jsonb_build_object('id', it ->> 'id', 'reason', 'bad-id');
      continue;
    end;

    select * into ex from public.sip_logs where id = sid;
    if found and ex.user_id <> me then
      rejected := rejected || jsonb_build_object('id', sid, 'reason', 'not-yours');
      continue;
    end if;

    v_del := coalesce((it ->> 'deleted')::boolean, false);
    if v_del then
      if ex.id is not null then
        if ex.at < now() - interval '48 hours' then
          problem := 'delete-too-old'; -- only today's and yesterday's sips can be deleted
        else
          update public.sip_logs
          set received = received + (case when deleted then 1 else 0 end), deleted = true, updated_at = now()
          where id = sid;
        end if;
      end if; -- a deletion of a sip the server never had: nothing to do
    else
      begin
        v_ml := (it ->> 'ml')::integer;
        v_at := (it ->> 'at')::timestamptz;
      exception when others then
        problem := 'bad-time';
      end;
      v_src := it ->> 'source';
      if problem is null then
        if v_ml is null or v_ml < 50 or v_ml > 250 or v_src is null or v_src not in ('tap', 'manual') then
          problem := 'size';
        elsif v_at is null then
          problem := 'bad-time';
        elsif v_at > now() + interval '5 minutes' then
          problem := 'future';
        elsif ex.id is null and v_at < now() - interval '48 hours' then
          problem := 'too-old';
        end if;
      end if;
      if problem is null then
        if ex.id is not null then
          -- a repeat (lost reply, retry), or an undo of a deletion
          update public.sip_logs
          set received = received + (case when deleted then 0 else 1 end), deleted = false, updated_at = now()
          where id = sid;
        else
          insert into public.sip_logs (id, user_id, ml, source, bottle_id, at)
          values (sid, me, v_ml, v_src, nullif(it ->> 'bottleId', ''), v_at);
        end if;
      end if;
    end if;

    if problem is null then
      accepted := accepted || to_jsonb(sid::text);
    else
      rejected := rejected || jsonb_build_object('id', sid, 'reason', problem);
    end if;
  end loop;

  return jsonb_build_object('accepted', accepted, 'rejected', rejected);
end;
$$;

revoke execute on function public.sync_sips(jsonb) from public, anon;
grant execute on function public.sync_sips(jsonb) to authenticated;
