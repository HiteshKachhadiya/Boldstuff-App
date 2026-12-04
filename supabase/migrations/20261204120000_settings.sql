-- Admin settings and Free/Premium switches (milestone 1, settings engine).
-- The defaults live in the app (@hc/shared settings.ts); a row here overrides one. So an empty
-- table means "all defaults", and an older app ignores keys it doesn't know.
-- Only admins change values, and only through admin_save(), which logs every change.

create table public.app_settings (
  key text primary key,
  value jsonb not null,
  updated_at timestamptz not null default now(),
  updated_by uuid references auth.users (id) on delete set null
);

create table public.feature_tiers (
  feature text primary key,
  premium boolean not null,
  updated_at timestamptz not null default now(),
  updated_by uuid references auth.users (id) on delete set null
);

-- One admin role (founder decision). Admins are added by hand in SQL by the project owner.
create table public.admins (
  user_id uuid primary key references auth.users (id) on delete cascade,
  added_at timestamptz not null default now()
);

create table public.admin_changes (
  id bigint generated always as identity primary key,
  at timestamptz not null default now(),
  by uuid references auth.users (id) on delete set null,
  what text not null, -- setting key, or feature:<key>
  old_value jsonb,
  new_value jsonb not null
);
create index admin_changes_at on public.admin_changes (at desc);

alter table public.app_settings enable row level security;
alter table public.feature_tiers enable row level security;
alter table public.admins enable row level security;
alter table public.admin_changes enable row level security;

create function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (select 1 from public.admins where user_id = (select auth.uid()));
$$;

-- Everyone (even before sign-in) may read settings and switches: the app needs them at start.
create policy "settings are readable" on public.app_settings for select to anon, authenticated using (true);
create policy "switches are readable" on public.feature_tiers for select to anon, authenticated using (true);
create policy "admins see admins" on public.admins for select to authenticated
  using (user_id = (select auth.uid()) or (select public.is_admin()));
create policy "admins see the change log" on public.admin_changes for select to authenticated
  using ((select public.is_admin()));
-- No insert/update/delete policies: writes go through admin_save() only.

-- What the app downloads at start (see mergeConfig in @hc/shared).
create function public.get_app_config()
returns jsonb
language sql
stable
security invoker
set search_path = ''
as $$
  select jsonb_build_object(
    'settings', coalesce((select jsonb_object_agg(s.key, s.value) from public.app_settings s), '{}'::jsonb),
    'features', coalesce((select jsonb_object_agg(f.feature, f.premium) from public.feature_tiers f), '{}'::jsonb),
    'updatedAt', (
      select max(t) from (
        select max(updated_at) as t from public.app_settings
        union all
        select max(updated_at) from public.feature_tiers
      ) x
    )
  );
$$;

-- Save settings and switches in one go; returns how many values changed. Every change is logged.
-- Value ranges are checked in the admin panel with the shared settingProblem(); here only types.
create function public.admin_save(settings jsonb default '{}'::jsonb, features jsonb default '{}'::jsonb)
returns integer
language plpgsql
security definer
set search_path = ''
as $$
declare
  k text;
  v jsonb;
  old jsonb;
  n integer := 0;
  me uuid := (select auth.uid());
begin
  if not public.is_admin() then
    raise exception 'Only admins can change settings.' using errcode = '42501';
  end if;
  if jsonb_typeof(settings) <> 'object' or jsonb_typeof(features) <> 'object' then
    raise exception 'settings and features must be objects';
  end if;

  for k, v in select * from jsonb_each(settings) loop
    if jsonb_typeof(v) not in ('number', 'string', 'boolean') then
      raise exception 'Setting % must be a number, text or on/off.', k;
    end if;
    select s.value into old from public.app_settings s where s.key = k;
    if old is distinct from v then
      insert into public.app_settings (key, value, updated_at, updated_by)
      values (k, v, now(), me)
      on conflict (key) do update set value = excluded.value, updated_at = now(), updated_by = me;
      insert into public.admin_changes (by, what, old_value, new_value) values (me, k, old, v);
      n := n + 1;
    end if;
  end loop;

  for k, v in select * from jsonb_each(features) loop
    if jsonb_typeof(v) <> 'boolean' then
      raise exception 'Feature % must be true (Premium) or false (Free).', k;
    end if;
    select to_jsonb(f.premium) into old from public.feature_tiers f where f.feature = k;
    if old is distinct from v then
      insert into public.feature_tiers (feature, premium, updated_at, updated_by)
      values (k, v::boolean, now(), me)
      on conflict (feature) do update set premium = excluded.premium, updated_at = now(), updated_by = me;
      insert into public.admin_changes (by, what, old_value, new_value) values (me, 'feature:' || k, old, v);
      n := n + 1;
    end if;
  end loop;

  return n;
end;
$$;

revoke execute on function public.is_admin() from public, anon;
revoke execute on function public.admin_save(jsonb, jsonb) from public, anon;
revoke execute on function public.get_app_config() from public;
grant execute on function public.is_admin() to authenticated;
grant execute on function public.admin_save(jsonb, jsonb) to authenticated;
grant execute on function public.get_app_config() to anon, authenticated;
