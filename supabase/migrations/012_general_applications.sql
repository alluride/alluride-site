-- Alluride database setup, part 12: general applications ("send us your resume").
-- A general application is a jobs row with kind = 'general'. It reuses the apply form,
-- resume storage, Applications inbox and forwarding, but is never marked up as a
-- Google JobPosting (Google allows resume collection for open positions only).

alter table public.jobs
  add column if not exists kind text not null default 'opening' check (kind in ('opening', 'general')),
  add column if not exists departments text[] not null default '{}';

-- One general application per company
create unique index if not exists jobs_one_general_per_source
  on public.jobs (source_id) where kind = 'general';

alter table public.applications
  add column if not exists department text;   -- which department a general applicant picked

alter table public.employer_sources
  add column if not exists general_apply_url text,                         -- the company's own "apply / submit resume" page
  add column if not exists general_departments text[] not null default '{}',
  add column if not exists general_suggested boolean not null default false; -- importer thinks the careers page takes general applications
