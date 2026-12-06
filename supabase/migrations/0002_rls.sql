-- Row-level security and role helpers
alter table public.profiles enable row level security;
alter table public.courses enable row level security;
alter table public.terms enable row level security;
alter table public.crossword_puzzles enable row level security;
alter table public.enrollments enable row level security;
alter table public.attempts enable row level security;
alter table public.progress enable row level security;
alter table public.certificates enable row level security;
alter table public.audit_log enable row level security;

-- Security-definer helpers avoid recursive RLS checks on profiles.
create or replace function public.is_staff()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and role in ('admin', 'instructor')
  );
$$;

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and role = 'admin'
  );
$$;

-- Learners may edit their own profile, but only admins (or trusted SQL) may change roles.
create or replace function public.prevent_role_escalation()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if new.role is distinct from old.role then
    -- auth.uid() is null for service-role and direct SQL maintenance.
    if auth.uid() is not null and not public.is_admin() then
      raise exception 'Only administrators can change roles.';
    end if;
  end if;
  return new;
end;
$$;

create trigger profiles_prevent_role_escalation
  before update on public.profiles
  for each row execute function public.prevent_role_escalation();

-- PROFILES
create policy "own profile read" on public.profiles
  for select using (id = auth.uid() or public.is_staff());
create policy "own profile update" on public.profiles
  for update using (id = auth.uid())
  with check (id = auth.uid());
create policy "admin manage profiles" on public.profiles
  for all using (public.is_admin()) with check (public.is_admin());

-- COURSES: published courses are visible to signed-in users; staff see everything.
create policy "published courses" on public.courses
  for select using (status = 'published' or public.is_staff());
create policy "staff manage courses" on public.courses
  for all using (public.is_staff()) with check (public.is_staff());

-- TERMS
create policy "terms read" on public.terms
  for select using (
    exists (
      select 1 from public.courses c
      where c.id = course_id and (c.status = 'published' or public.is_staff())
    )
  );
create policy "staff manage terms" on public.terms
  for all using (public.is_staff()) with check (public.is_staff());

-- CROSSWORD PUZZLES
create policy "puzzles read" on public.crossword_puzzles
  for select using (
    exists (
      select 1 from public.courses c
      where c.id = course_id and (c.status = 'published' or public.is_staff())
    )
  );
create policy "staff manage puzzles" on public.crossword_puzzles
  for all using (public.is_staff()) with check (public.is_staff());

-- ENROLLMENTS
create policy "own enrollments" on public.enrollments
  for select using (user_id = auth.uid() or public.is_staff());
create policy "self enroll" on public.enrollments
  for insert with check (
    user_id = auth.uid()
    and exists (
      select 1 from public.courses c
      where c.id = course_id and c.status = 'published'
    )
  );
create policy "staff manage enrollments" on public.enrollments
  for all using (public.is_staff()) with check (public.is_staff());

-- ATTEMPTS: read-only to clients. Writes go through the authenticated API route,
-- which uses the service role and sets user_id from the verified session.
create policy "own attempts read" on public.attempts
  for select using (user_id = auth.uid() or public.is_staff());

-- PROGRESS: maintained by a security-definer trigger.
create policy "own progress read" on public.progress
  for select using (user_id = auth.uid() or public.is_staff());

-- CERTIFICATES: read own; public verification uses verify_certificate().
create policy "own certs read" on public.certificates
  for select using (user_id = auth.uid() or public.is_staff());

-- AUDIT LOG: administrators only. API routes append through the service role.
create policy "admin audit read" on public.audit_log
  for select using (public.is_admin());
