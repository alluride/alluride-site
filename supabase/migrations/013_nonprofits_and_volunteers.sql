-- Alluride database setup, part 13: motorcycle nonprofits and free volunteer postings.
-- Volunteer postings are free, and only for nonprofits Eric has verified (IRS Tax Exempt
-- Organization Search). For-profit businesses can't post unpaid "volunteer" roles.

-- Companies directory: a "Nonprofits & clubs" group
alter table public.employer_sources drop constraint employer_sources_category_check;
alter table public.employer_sources add constraint employer_sources_category_check
  check (category in ('dealership', 'oem', 'parts', 'gear', 'distributor', 'racing', 'nonprofit', 'other'));

alter table public.employer_sources
  add column if not exists ein text,                       -- IRS Employer Identification Number, e.g. 12-3456789
  add column if not exists nonprofit_type text
    check (nonprofit_type is null or nonprofit_type in ('501(c)(3)', '501(c)(4)', '501(c)(6)', '501(c)(7)', '501(c)(19)')),
  add column if not exists nonprofit_verified boolean not null default false;

-- Jobs: a Volunteer job type and a free "volunteer" plan
alter table public.jobs drop constraint jobs_employment_type_check;
alter table public.jobs add constraint jobs_employment_type_check
  check (employment_type in ('Full-time', 'Part-time', 'Seasonal', 'Volunteer'));

alter table public.jobs drop constraint jobs_plan_check;
alter table public.jobs add constraint jobs_plan_check
  check (plan is null or plan in ('single', 'featured', 'extended', 'unlimited', 'volunteer'));
