-- Alluride database setup, part 15: two optional application fields.
alter table public.applications
  add column if not exists referred_by text,   -- who referred the applicant (optional)
  add column if not exists profile_url text;   -- LinkedIn, portfolio or social media link (optional)
