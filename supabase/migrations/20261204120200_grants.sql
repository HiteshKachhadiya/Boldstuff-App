-- Table permissions for the API roles. This project does not grant them by default, so each table
-- says what the app may do; row-level security still decides which rows (see the earlier migrations).
-- Writes to settings, switches and sips go through functions only, so those tables are read-only here.

grant select on public.app_settings to anon, authenticated;
grant select on public.feature_tiers to anon, authenticated;
grant select on public.admins to authenticated;
grant select on public.admin_changes to authenticated;
grant select, insert, update on public.profiles to authenticated;
grant select on public.sip_logs to authenticated;
