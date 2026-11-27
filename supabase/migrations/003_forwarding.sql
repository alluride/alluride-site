-- Alluride database setup, part 3: track forwarding applications to employers (for imported jobs).
-- Run once in Supabase: SQL Editor > New query > paste > Run.

alter table public.applications
  add column forwarded_at timestamptz,   -- when Eric sent the application to the employer
  add column forwarded_note text;        -- e.g. "Emailed to service manager, jane@dealer.com"

create index applications_forwarding_idx on public.applications (forwarded_at, created_at);

-- The server (secret key) already has full access to this table from part 2.
