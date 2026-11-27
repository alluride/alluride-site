-- Alluride database setup, part 2: who may use which table.
-- This Supabase project gives no access to new tables by default, so we grant it explicitly.
-- The Row Level Security rules from part 1 still decide WHICH rows each role can see.

-- The website's server (secret key): full access to everything
grant usage on schema public to service_role;
grant select, insert, update, delete on all tables in schema public to service_role;
grant execute on function public.record_job_view(uuid) to service_role;

-- Visitors (publishable key): read live jobs and employer names only
grant usage on schema public to anon, authenticated;
grant select on public.jobs, public.employers to anon, authenticated;

-- Signed-in employer team members (rules limit them to their own company's data)
grant select on public.employer_members, public.job_views, public.applications to authenticated;
grant update (status, private_notes) on public.applications to authenticated;
