-- 030: "New since you last looked" badges in the admin menu (2026-12-10).
-- One row per admin per tab: when they last opened it. Anything created after that counts as new.
create table if not exists public.admin_seen (
  email text not null check (email = lower(email)),
  section text not null check (section in ('applications', 'companies', 'talent', 'leads', 'messages', 'signups', 'subscribers')),
  seen_at timestamptz not null default now(),
  primary key (email, section)
);
alter table public.admin_seen enable row level security;   -- server-only; no public rules
revoke all on public.admin_seen from anon, authenticated;
grant select, insert, update, delete on public.admin_seen to service_role;

-- Accounts live in Supabase's private auth area, which the website can't count directly.
-- This returns only a number, and only to the website server.
create or replace function public.count_signups_since(since timestamptz)
returns integer
language sql
stable
security definer
set search_path = ''
as $$ select count(*)::int from auth.users where created_at > since and email is not null and email <> '' $$;
revoke all on function public.count_signups_since(timestamptz) from public, anon, authenticated;
grant execute on function public.count_signups_since(timestamptz) to service_role;
