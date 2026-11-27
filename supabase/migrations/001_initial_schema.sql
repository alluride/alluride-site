-- Alluride database setup, part 1: tables, security rules, resume storage.
-- Run once in Supabase: SQL Editor > New query > paste > Run.

-- ============ EMPLOYERS ============
create table public.employers (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  company_type text,           -- e.g. "Dealership · Multi-brand"
  website text,
  logo_color text not null default 'navy',
  created_at timestamptz not null default now()
);

-- Which signed-in users can manage which employer (filled in when employer sign-in is built)
create table public.employer_members (
  employer_id uuid not null references public.employers(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  role text not null default 'owner' check (role in ('owner', 'member')),
  created_at timestamptz not null default now(),
  primary key (employer_id, user_id)
);

-- ============ JOBS ============
create table public.jobs (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  employer_id uuid references public.employers(id) on delete set null,
  title text not null,
  category text not null check (category in (
    'technician','service-advisor','parts-accessories','dealership-sales',
    'finance','dealer-management','engineering-design','marketing-brand')),
  company_name text not null,
  company_type text,
  company_website text,
  logo_color text not null default 'navy',
  city text,
  state text,
  remote_region text,
  workplace text not null check (workplace in ('On-site','Hybrid','Remote')),
  employment_type text not null check (employment_type in ('Full-time','Part-time','Seasonal')),
  salary_min numeric,
  salary_max numeric,
  salary_unit text check (salary_unit in ('HOUR','YEAR')),
  level text,
  level_key text check (level_key in ('entry','mid','senior')),
  tags text[] not null default '{}',
  summary text not null,
  responsibilities text[] not null default '{}',
  requirements text[] not null default '{}',
  benefits text[] not null default '{}',
  featured_until timestamptz,                  -- featured while this is in the future
  early_applicant boolean not null default false,
  -- 'alluride' = posted (and paid for) on Alluride; 'imported' = pulled from an employer's careers page
  source text not null default 'alluride' check (source in ('alluride','imported')),
  external_apply_url text,                     -- only for imported jobs
  status text not null default 'active' check (status in ('draft','active','removed')),
  date_posted timestamptz not null default now(),
  valid_through timestamptz not null,          -- after this the job disappears from the site
  is_sample boolean not null default false,    -- sample data for previews; delete before launch
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index jobs_live_idx on public.jobs (status, valid_through, date_posted desc);
create index jobs_employer_idx on public.jobs (employer_id);

-- ============ APPLICATIONS ============
create table public.applications (
  id uuid primary key default gen_random_uuid(),
  job_id uuid not null references public.jobs(id) on delete cascade,
  name text not null,
  email text not null,
  phone text not null,
  location text not null,
  note text,
  resume_path text not null,                   -- file location in the private "resumes" storage bucket
  resume_filename text not null,
  consent boolean not null check (consent),
  status text not null default 'New' check (status in ('New','Reviewing','Interview','Hired','Not a fit')),
  private_notes text,
  is_sample boolean not null default false,
  created_at timestamptz not null default now()
);
create index applications_job_idx on public.applications (job_id, created_at desc);

-- ============ JOB VIEWS (one row per job per day) ============
create table public.job_views (
  job_id uuid not null references public.jobs(id) on delete cascade,
  day date not null default current_date,
  views integer not null default 0,
  primary key (job_id, day)
);

-- Adds one view safely, even when many people view at once
create or replace function public.record_job_view(p_job_id uuid)
returns void
language sql
security definer
set search_path = public
as $$
  insert into public.job_views (job_id, day, views) values (p_job_id, current_date, 1)
  on conflict (job_id, day) do update set views = public.job_views.views + 1;
$$;
-- Only the website's server may call it (stops outsiders inflating view counts)
revoke execute on function public.record_job_view(uuid) from public, anon, authenticated;

-- ============ SECURITY (Row Level Security) ============
-- With RLS on, nobody can read or change anything unless a rule below allows it.
-- The website's server uses the secret key, which can do everything, so it never runs in the browser.
alter table public.employers enable row level security;
alter table public.employer_members enable row level security;
alter table public.jobs enable row level security;
alter table public.applications enable row level security;
alter table public.job_views enable row level security;

-- Anyone may read live jobs (needed for the public job pages)
create policy "Public can read live jobs" on public.jobs
  for select using (status = 'active' and valid_through > now());

-- Anyone may read employer names (shown on job pages)
create policy "Public can read employers" on public.employers
  for select using (true);

-- Employers' team members can see and update their own jobs' applications (used once sign-in exists)
create policy "Members read their applications" on public.applications
  for select to authenticated using (
    exists (select 1 from public.jobs j join public.employer_members m on m.employer_id = j.employer_id
            where j.id = applications.job_id and m.user_id = auth.uid()));

create policy "Members update their applications" on public.applications
  for update to authenticated using (
    exists (select 1 from public.jobs j join public.employer_members m on m.employer_id = j.employer_id
            where j.id = applications.job_id and m.user_id = auth.uid()));

create policy "Members read their memberships" on public.employer_members
  for select to authenticated using (user_id = auth.uid());

create policy "Members read their job views" on public.job_views
  for select to authenticated using (
    exists (select 1 from public.jobs j join public.employer_members m on m.employer_id = j.employer_id
            where j.id = job_views.job_id and m.user_id = auth.uid()));

-- ============ RESUME STORAGE ============
-- Private bucket: files can only be reached through short-lived links the server creates.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('resumes', 'resumes', false, 4194304, array[
  'application/pdf',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
]);
