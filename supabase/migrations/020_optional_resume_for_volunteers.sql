-- 020: Volunteer sign-ups don't need a resume (2026-11-30).
-- The resume stays required for paid jobs; that's enforced in the apply form's server action.
alter table public.applications alter column resume_path drop not null;
alter table public.applications alter column resume_filename drop not null;
