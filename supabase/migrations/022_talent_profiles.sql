-- 022: Talent profiles (Phase A of the Talent Database, 2026-11-30).
-- Job seekers who CHOSE to let powersports employers find them. Consent-based only:
-- profiles come from the person (talent profile page, or the opt-in box on the apply form).
-- Server-only: no access with the public key; the site reads/writes with the service key
-- after checking who is signed in.

create table if not exists public.talent_profiles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid unique references auth.users(id) on delete set null, -- set once they sign in
  email text not null unique check (email = lower(email)),
  full_name text not null check (char_length(full_name) between 2 and 120),
  phone text,
  headline text check (char_length(headline) <= 140),
  roles text[] not null default '{}',               -- job category slugs (Eric's 46)
  years_experience int check (years_experience between 0 and 60),
  city text,
  state text check (state is null or state ~ '^[A-Z]{2}$'),
  postal_code text check (postal_code is null or postal_code ~ '^\d{5}$'),
  willing_to_relocate boolean not null default false,
  brands text[] not null default '{}',
  certifications text[] not null default '{}',
  has_endorsement boolean,
  has_own_tools boolean,
  availability text check (availability in ('now', 'two_weeks', 'month', 'exploring')),
  pay_min numeric check (pay_min > 0),
  pay_unit text check (pay_unit in ('HOUR', 'YEAR')),
  resume_path text,                                  -- private "resumes" bucket, talent/ folder
  resume_filename text,
  visible boolean not null default true,             -- the candidate's own on/off switch
  admin_hidden boolean not null default false,       -- Eric can hide a profile
  source text not null default 'profile' check (source in ('profile', 'application')),
  consent_at timestamptz not null default now(),
  consent_text text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.talent_profiles enable row level security;
revoke all on public.talent_profiles from anon, authenticated;
grant all on public.talent_profiles to service_role;

create index if not exists talent_profiles_state_idx on public.talent_profiles (state);
create index if not exists talent_profiles_roles_idx on public.talent_profiles using gin (roles);
