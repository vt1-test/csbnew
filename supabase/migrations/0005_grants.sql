-- Explicit privileges for the Supabase API roles.
--
-- The project's default grants for the public schema only included
-- TRUNCATE/REFERENCES/TRIGGER/MAINTAIN for anon and authenticated, so even
-- published-course reads failed with "permission denied for table courses".
-- RLS decides which rows a role may touch; these grants decide which
-- operations are possible at all.

revoke all on table
  public.profiles,
  public.courses,
  public.terms,
  public.crossword_puzzles,
  public.enrollments,
  public.attempts,
  public.progress,
  public.certificates,
  public.audit_log
from anon, authenticated, service_role;

revoke all on all sequences in schema public from anon, authenticated, service_role;

grant usage on schema public to anon, authenticated, service_role;

-- Anonymous visitors can read the published catalogue and verify certificates.
grant select on table public.courses, public.terms to anon;
grant execute on function public.verify_certificate(text) to anon, authenticated;

-- Signed-in learners and staff.
grant select on table public.courses, public.terms, public.crossword_puzzles to authenticated;
grant select, update on table public.profiles to authenticated;
grant select, insert on table public.enrollments to authenticated;
grant select on table public.attempts, public.progress, public.certificates to authenticated;
grant select on table public.audit_log to authenticated;

-- Staff create and edit course content through their own session; RLS limits
-- these writes to admins and instructors.
grant insert, update, delete on table public.courses, public.terms, public.crossword_puzzles to authenticated;

-- Server-only work (attempts, certificate issue, audit writes) uses the
-- service role, which bypasses RLS but still needs table privileges.
grant all on table
  public.profiles,
  public.courses,
  public.terms,
  public.crossword_puzzles,
  public.enrollments,
  public.attempts,
  public.progress,
  public.certificates,
  public.audit_log
to service_role;

grant usage, select on all sequences in schema public to service_role;

-- RLS policies call these helpers while evaluating anon/authenticated requests.
grant execute on function public.is_staff() to anon, authenticated;
grant execute on function public.is_admin() to anon, authenticated;
grant execute on function public.admin_stats() to authenticated;

-- Future tables in public get a safe baseline instead of the permissive
-- TRUNCATE/REFERENCES/TRIGGER/MAINTAIN defaults that were present here.
alter default privileges for role postgres in schema public
  revoke all on tables from anon, authenticated, service_role;
alter default privileges for role postgres in schema public
  grant select on tables to anon, authenticated;
alter default privileges for role postgres in schema public
  grant all on tables to service_role;

alter default privileges for role postgres in schema public
  revoke all on sequences from anon, authenticated, service_role;
alter default privileges for role postgres in schema public
  grant usage, select on sequences to service_role;
