-- Alluride database setup, part 16: weekly job alert subscribers.
-- Double opt-in: people confirm by email before they get alerts. Every alert has a one-click unsubscribe.

create table if not exists public.subscribers (
  id uuid primary key default gen_random_uuid(),
  email text not null unique,
  status text not null default 'pending' check (status in ('pending', 'active', 'unsubscribed')),
  token uuid not null default gen_random_uuid(),   -- secret used in confirm / unsubscribe links
  created_at timestamptz not null default now(),
  confirmed_at timestamptz,
  unsubscribed_at timestamptz,
  last_sent_at timestamptz
);

alter table public.subscribers enable row level security;  -- server-only (admin key); no public rules
grant select, insert, update, delete on public.subscribers to service_role;
