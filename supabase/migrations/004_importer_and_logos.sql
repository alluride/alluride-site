-- Alluride database setup, part 4: job importer (employer careers pages), review queue, company logos.
-- Run once in Supabase: SQL Editor > New query > paste > Run.

-- ============ EMPLOYER SOURCES (careers pages the importer checks) ============
create table public.employer_sources (
  id uuid primary key default gen_random_uuid(),
  company_name text not null,
  company_type text,                    -- e.g. "Dealership · Multi-brand"
  website text,
  careers_url text not null unique,
  logo_url text,                        -- public URL in the "logos" storage bucket
  logo_color text not null default 'navy',
  active boolean not null default true,
  -- Partner = has posted with Alluride or given permission to show its logo under "Trusted by".
  is_partner boolean not null default false,
  notes text,
  last_checked_at timestamptz,
  last_status text,                     -- short human-readable result of the last check
  last_content_hash text,               -- lets us skip unchanged pages (saves Firecrawl credits)
  last_job_count integer,
  created_at timestamptz not null default now()
);
alter table public.employer_sources enable row level security;   -- admin-only; no public rules
grant select, insert, update, delete on public.employer_sources to service_role;

-- ============ JOBS: link to source, review status, logo ============
alter table public.jobs
  add column source_id uuid references public.employer_sources(id) on delete set null,
  add column external_url text,         -- the job's page on the employer's site (used to match on re-checks)
  add column logo_url text;

create unique index jobs_source_external_idx on public.jobs (source_id, external_url) where external_url is not null;

-- New statuses: 'review' (imported, waiting for Eric) and 'rejected'
alter table public.jobs drop constraint jobs_status_check;
alter table public.jobs add constraint jobs_status_check
  check (status in ('draft', 'review', 'active', 'removed', 'rejected'));

alter table public.employers add column logo_url text;

-- ============ LOGOS STORAGE (public: logos are meant to be seen) ============
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('logos', 'logos', true, 1048576, array['image/png', 'image/jpeg', 'image/webp', 'image/gif']);
-- (SVG is left out on purpose: SVG files can carry scripts.)
