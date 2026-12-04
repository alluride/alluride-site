-- 026: Talent profile "Other" job and an optional link (2026-12-03).
-- other_role: a job not in the 46 categories, typed by the candidate; counts as one of their 5 picks.
-- profile_link: LinkedIn, portfolio or social media. Identifies the person, so (like phone, email and
-- resume) it is shared with an employer only after the candidate accepts an introduction.

alter table public.talent_profiles
  add column if not exists other_role text check (other_role is null or char_length(other_role) <= 80),
  add column if not exists profile_link text check (profile_link is null or (char_length(profile_link) <= 300 and profile_link ~ '^https?://'));
