-- Alluride database setup, part 10: richer company pages.
-- Extra facts and social links shown on /companies/[slug]. All optional.

alter table public.employer_sources
  add column if not exists what_they_do text,   -- short fact tile, e.g. "Racing suits, boots and helmets"
  add column if not exists known_for text,      -- brands a dealership carries, or what a company is known for
  add column if not exists company_size text
    check (company_size is null or company_size in ('small', 'medium', 'large')),
  add column if not exists founded_year int,
  add column if not exists linkedin_url text,
  add column if not exists instagram_url text,
  add column if not exists facebook_url text,
  add column if not exists youtube_url text;
