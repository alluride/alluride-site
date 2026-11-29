-- Alluride database setup, part 18: confidential job postings.
-- When confidential is true, the public job row never holds the employer's name, website, logo or
-- company link (company_name is "Confidential company", source_id is null). Only employer_id
-- (private: the employers table isn't public) ties it back to the company, for the employer's
-- dashboard and Eric's admin.
alter table public.jobs add column if not exists confidential boolean not null default false;

-- Lock down private data. The site reads these tables only on the server with the secret key,
-- except the job list, which reads the public job columns below with the public key.
-- employer_id is left out so a confidential job can't be matched to the same employer's other jobs.
drop policy if exists "Public can read employers" on public.employers;
revoke select on public.employers from anon, authenticated;
revoke select on public.employer_sources from anon, authenticated;
revoke select on public.jobs from anon, authenticated;
grant select (id, slug, title, category, company_name, company_type, company_website, logo_color, city, state,
  remote_region, workplace, employment_type, salary_min, salary_max, salary_unit, level, level_key, tags, summary,
  responsibilities, requirements, benefits, featured_until, early_applicant, source, external_apply_url, status,
  date_posted, valid_through, source_id, logo_url, job_category, kind, departments, confidential)
  on public.jobs to anon, authenticated;
