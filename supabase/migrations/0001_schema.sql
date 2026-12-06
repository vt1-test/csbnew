create extension if not exists pgcrypto with schema extensions;
create extension if not exists "uuid-ossp" with schema extensions;
set search_path = public, extensions;

-- SkillForge schema
create extension if not exists "uuid-ossp";
create extension if not exists "pgcrypto";

create type public.user_role as enum ('learner', 'instructor', 'admin');
create type public.activity_type as enum ('glossary', 'flashcards', 'quiz', 'matching', 'crossword', 'adventure');
create type public.course_status as enum ('draft', 'published', 'archived');

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null unique,
  full_name text,
  avatar_url text,
  role public.user_role not null default 'learner',
  organisation text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  last_seen_at timestamptz
);

create table public.courses (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null,
  description text,
  cover_url text,
  status public.course_status not null default 'draft',
  pass_mark int not null default 80 check (pass_mark between 0 and 100),
  certificate_enabled boolean not null default true,
  created_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- The atomic content unit: every activity is generated from these terms.
create table public.terms (
  id uuid primary key default gen_random_uuid(),
  course_id uuid not null references public.courses(id) on delete cascade,
  term text not null,
  definition text not null,
  answer_key text generated always as (upper(regexp_replace(term, '[^A-Za-z0-9]', '', 'g'))) stored,
  sort_order int not null default 0,
  crossword_eligible boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (course_id, term)
);
create index terms_course_idx on public.terms(course_id, sort_order);

-- Saved crossword layouts keep a course's puzzle stable between visits.
create table public.crossword_puzzles (
  id uuid primary key default gen_random_uuid(),
  course_id uuid not null references public.courses(id) on delete cascade,
  title text not null default 'Crossword',
  rows int not null,
  cols int not null,
  layout jsonb not null,
  seed int not null,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);
create index crossword_course_idx on public.crossword_puzzles(course_id) where is_active;

create table public.enrollments (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  course_id uuid not null references public.courses(id) on delete cascade,
  enrolled_at timestamptz not null default now(),
  completed_at timestamptz,
  unique (user_id, course_id)
);

create table public.attempts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  course_id uuid not null references public.courses(id) on delete cascade,
  activity public.activity_type not null,
  score int not null check (score between 0 and 100),
  correct int not null default 0,
  total int not null default 0,
  duration_seconds int not null default 0,
  passed boolean not null default false,
  detail jsonb,
  started_at timestamptz not null default now(),
  completed_at timestamptz not null default now()
);
create index attempts_user_course_idx on public.attempts(user_id, course_id, activity);
create index attempts_course_idx on public.attempts(course_id, completed_at desc);

-- Fast dashboard snapshot, maintained by the attempt trigger.
create table public.progress (
  user_id uuid not null references public.profiles(id) on delete cascade,
  course_id uuid not null references public.courses(id) on delete cascade,
  activity public.activity_type not null,
  best_score int not null default 0,
  attempts_count int not null default 0,
  last_attempt_at timestamptz,
  completed boolean not null default false,
  primary key (user_id, course_id, activity)
);

create table public.certificates (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  course_id uuid not null references public.courses(id) on delete cascade,
  verify_code text not null unique default encode(extensions.gen_random_bytes(6), 'hex'),
  issued_at timestamptz not null default now(),
  final_score int not null,
  pdf_path text,
  unique (user_id, course_id)
);

create table public.audit_log (
  id bigserial primary key,
  actor_id uuid references public.profiles(id) on delete set null,
  action text not null,
  entity text not null,
  entity_id text,
  payload jsonb,
  created_at timestamptz not null default now()
);

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger profiles_updated before update on public.profiles
  for each row execute function public.set_updated_at();
create trigger courses_updated before update on public.courses
  for each row execute function public.set_updated_at();
create trigger terms_updated before update on public.terms
  for each row execute function public.set_updated_at();

-- Create a profile for every auth user. Runs as the table owner so RLS cannot block signup.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, email, full_name, avatar_url)
  values (
    new.id,
    new.email,
    nullif(new.raw_user_meta_data->>'full_name', ''),
    nullif(new.raw_user_meta_data->>'avatar_url', '')
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();
