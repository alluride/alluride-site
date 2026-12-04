-- 025: Talent Database Phase B (2026-12-03). AI resume reading, only when the candidate clicks
-- "Fill my profile from my resume". Suggestions are never saved until the candidate saves the form.

alter table public.talent_profiles
  add column if not exists skills text[] not null default '{}',
  add column if not exists summary text check (summary is null or char_length(summary) <= 220),
  add column if not exists summary_approved boolean not null default false, -- shown to employers only when ticked
  add column if not exists wants_next text check (wants_next is null or char_length(wants_next) <= 220),
  add column if not exists ai_filled_at timestamptz;                       -- last time AI suggestions were saved

-- One row per AI resume reading: limits each person to 3 a day and shows Eric how often it's used.
-- Stores no resume content.
create table if not exists public.talent_ai_reads (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  ok boolean not null default true,
  created_at timestamptz not null default now()
);
create index if not exists talent_ai_reads_user_idx on public.talent_ai_reads (user_id, created_at desc);

alter table public.talent_ai_reads enable row level security;   -- server-only; the site uses the secret key
revoke all on public.talent_ai_reads from anon, authenticated;
grant select, insert, delete on public.talent_ai_reads to service_role;
grant usage, select on sequence public.talent_ai_reads_id_seq to service_role;
