-- Alluride database setup, part 29 (2026-12-08): resume match ratings on applications.
-- After someone applies with a resume, Claude Haiku compares it with the job posting and stores
-- Strong / Possible / Weak plus short reasons. Shown to the applicant, the employer and Eric.
-- It is a guide only: nothing is hidden or rejected because of it.

alter table public.applications
  add column if not exists match_level text check (match_level in ('Strong', 'Possible', 'Weak')),
  add column if not exists match_summary text,
  add column if not exists match_strengths text[] not null default '{}',
  add column if not exists match_gaps text[] not null default '{}',
  -- Set when rating finished. Set with match_level null = the resume couldn't be rated.
  add column if not exists matched_at timestamptz;

-- Employers' signed-in reads use the table-level SELECT grant from 002, so no new grant is needed.
-- Only the server (secret key) writes these columns.
