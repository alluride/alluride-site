-- Alluride database setup, part 6: company profiles for the Companies directory.
-- Run once in Supabase: SQL Editor > New query > paste > Run.

alter table public.employer_sources
  add column slug text unique,          -- web address part, e.g. "fay-myers-motorcycle-world"
  add column category text not null default 'other'
    check (category in ('dealership', 'oem', 'parts', 'gear', 'distributor', 'racing', 'other')),
  add column description text,          -- one or two sentences shown in the directory
  add column location text;             -- e.g. "Denver, CO"

-- Fill in web addresses for companies already on the list
update public.employer_sources
set slug = trim(both '-' from regexp_replace(lower(replace(company_name, '&', 'and')), '[^a-z0-9]+', '-', 'g'))
where slug is null;

-- First guess at each company's group from its type (can be changed on the Sources page)
update public.employer_sources set category = case
  when company_type ilike 'dealership%' then 'dealership'
  when company_type ilike 'oem%' then 'oem'
  when company_type ~* 'distributor|retailer' then 'distributor'
  when company_type ~* 'helmet|gear|apparel|goggle' then 'gear'
  when company_type ~* 'parts|exhaust|performance|tools|batter|lighting|belt' then 'parts'
  else 'other' end;
