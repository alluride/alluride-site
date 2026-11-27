-- Alluride database setup, part 9: employer accounts, Stripe billing and payments.

-- Each employer account owns one company profile (a row in employer_sources, which powers /companies).
-- Employers who post directly may have no careers page to import from.
alter table public.employer_sources
  alter column careers_url drop not null,
  add column employer_id uuid references public.employers(id) on delete set null,
  -- false = an employer account linked itself to an existing company; Eric confirms in admin before
  -- the employer can edit the shared company profile
  add column employer_verified boolean not null default false;
create index employer_sources_employer_idx on public.employer_sources (employer_id);

alter table public.employers
  add column company_id uuid references public.employer_sources(id) on delete set null,
  add column stripe_customer_id text unique,
  add column subscription_id text,
  add column subscription_status text,           -- Stripe status: active, past_due, canceled…
  add column subscription_period_end timestamptz;

-- How each job was paid for
alter table public.jobs
  add column plan text check (plan is null or plan in ('single', 'featured', 'extended', 'unlimited'));

create table public.payments (
  id uuid primary key default gen_random_uuid(),
  employer_id uuid not null references public.employers(id) on delete cascade,
  job_id uuid references public.jobs(id) on delete set null,
  plan text not null check (plan in ('single', 'featured', 'extended', 'unlimited')),
  amount_cents integer not null,
  stripe_session_id text not null unique,     -- makes fulfilment safe to run twice
  stripe_payment_intent text,
  stripe_subscription_id text,
  created_at timestamptz not null default now()
);
create index payments_employer_idx on public.payments (employer_id, created_at desc);
alter table public.payments enable row level security;
grant select, insert, update, delete on public.payments to service_role;
