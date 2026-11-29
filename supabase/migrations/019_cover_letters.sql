-- Alluride database setup, part 19: an optional cover letter file with each application.
-- Stored in the same private "resumes" bucket; employers and Eric download it through 60-second links.
alter table public.applications add column if not exists cover_letter_path text;
alter table public.applications add column if not exists cover_letter_filename text;
