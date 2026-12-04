-- 024: Spam handling for admin → Messages (2026-12-03).
-- Messages can be marked Spam; senders Eric marks as spam go straight to Spam next time (no email alert).
alter table public.messages drop constraint if exists messages_status_check;
alter table public.messages add constraint messages_status_check check (status in ('New', 'Done', 'Spam'));

create table if not exists public.spam_senders (
  email text primary key check (email = lower(email)),
  created_at timestamptz not null default now()
);
alter table public.spam_senders enable row level security;   -- admin-only; the website server uses the secret key
revoke all on public.spam_senders from anon, authenticated;
grant select, insert, update, delete on public.spam_senders to service_role;
