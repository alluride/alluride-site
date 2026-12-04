-- 027: Talent profiles can hide from specific companies (2026-12-04, plans/talent-hide-companies.md).
-- hidden_company_ids: companies picked from Alluride's Companies list (employer_sources.id).
-- hidden_domains: websites typed by the candidate (e.g. "yourdealership.com") for companies not listed yet.
-- Phase C employer search and intro requests must skip a profile when the searching employer's company
-- is listed, or its website / sign-in email domain matches a hidden domain. Never shown to employers.

alter table public.talent_profiles
  add column if not exists hidden_company_ids uuid[] not null default '{}' check (cardinality(hidden_company_ids) <= 10),
  add column if not exists hidden_domains text[] not null default '{}' check (cardinality(hidden_domains) <= 10);
