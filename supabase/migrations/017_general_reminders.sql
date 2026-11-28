-- Alluride database setup, part 17: remember when Eric was reminded that a general application
-- is about to expire, so each one gets one reminder (cleared again when he renews it).
alter table public.jobs add column if not exists reminder_sent_at timestamptz;
