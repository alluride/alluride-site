-- 023: Candidates follow companies (2026-11-30). Server-only, like talent_profiles.
-- A daily email lists new jobs from the companies someone follows (only once MAILING_ADDRESS is set).
create table if not exists public.company_follows (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  email text not null check (email = lower(email)),
  company_id uuid not null references public.employer_sources(id) on delete cascade,
  emails boolean not null default true,                 -- new-job emails on/off
  email_token uuid not null default gen_random_uuid(),  -- one-click unsubscribe link
  notified_through timestamptz not null default now(),  -- jobs posted after this go in the next email
  created_at timestamptz not null default now(),
  unique (user_id, company_id)
);
alter table public.company_follows enable row level security;
revoke all on public.company_follows from anon, authenticated;
grant all on public.company_follows to service_role;
create index if not exists company_follows_company_idx on public.company_follows (company_id);
create index if not exists company_follows_token_idx on public.company_follows (email_token);
