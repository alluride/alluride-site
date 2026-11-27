-- Alluride database setup, part 5: sales leads (companies to pitch Alluride to).
-- Run once in Supabase: SQL Editor > New query > paste > Run.

create table public.leads (
  id uuid primary key default gen_random_uuid(),
  company_name text not null,
  website text unique,
  company_type text,                 -- e.g. "Dealership", "Brand", "Parts"
  location text,                     -- e.g. "Roswell, GA"
  contact_name text,
  contact_email text,
  contact_phone text,
  status text not null default 'New'
    check (status in ('New', 'Contacted', 'Interested', 'Partner', 'Not interested')),
  notes text,
  last_contacted_at timestamptz,
  created_at timestamptz not null default now()
);

alter table public.leads enable row level security;   -- admin-only; no public rules
grant select, insert, update, delete on public.leads to service_role;
