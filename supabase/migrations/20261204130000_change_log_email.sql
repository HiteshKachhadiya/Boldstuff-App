-- The change log shows who made each change. Admins can't read auth.users, so the email is kept
-- on the log row itself, taken from the signed-in admin's token when the change is saved.

alter table public.admin_changes add column by_email text;

create or replace function public.admin_save(settings jsonb default '{}'::jsonb, features jsonb default '{}'::jsonb)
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
  me_email text := (select auth.jwt() ->> 'email');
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
      insert into public.admin_changes (by, by_email, what, old_value, new_value) values (me, me_email, k, old, v);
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
      insert into public.admin_changes (by, by_email, what, old_value, new_value) values (me, me_email, 'feature:' || k, old, v);
      n := n + 1;
    end if;
  end loop;

  return n;
end;
$$;
