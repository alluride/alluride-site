-- Alluride database setup, part 8: messages from the Contact, Remove my info and Report a job forms.

create table public.messages (
  id uuid primary key default gen_random_uuid(),
  kind text not null check (kind in ('contact', 'removal', 'report')),
  name text,
  email text not null,
  topic text,                          -- contact: who they are; removal: what to remove; report: reason
  message text,
  job_id uuid references public.jobs(id) on delete set null,   -- for job reports
  status text not null default 'New' check (status in ('New', 'Done')),
  created_at timestamptz not null default now()
);
create index messages_status_idx on public.messages (status, created_at desc);

alter table public.messages enable row level security;   -- admin-only; the website server writes with the secret key
grant select, insert, update, delete on public.messages to service_role;
