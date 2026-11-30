-- 021: Exact job locations for Google's "near me" job search (2026-11-30).
-- postal_code: optional ZIP / postal code. country: 2-letter ISO code (US unless set).
alter table public.jobs add column if not exists postal_code text
  check (postal_code is null or postal_code ~ '^[A-Za-z0-9 -]{3,10}$');
alter table public.jobs add column if not exists country text not null default 'US'
  check (country ~ '^[A-Z]{2}$');

-- Both are public job details, like city and state.
grant select (postal_code, country) on public.jobs to anon, authenticated;

-- Two imported jobs were outside the US but marked as US (city held the province/country name).
update public.jobs set country = 'CA', city = null
  where slug = 'district-sales-manager-bc-canada-troy-lee-designs-british-columbia-bc-ed66';
update public.jobs set country = 'FR', city = null, state = null
  where slug = 'manager-inside-sales-and-logistics-troy-lee-designs-france-fr-165f';
