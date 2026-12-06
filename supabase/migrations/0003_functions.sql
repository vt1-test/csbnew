-- Progress, certificates and analytics
create or replace function public.after_attempt_insert()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_pass_mark int;
  v_cert_enabled boolean;
  v_required int := 4;
  v_passed_count int;
  v_avg int;
begin
  select pass_mark, certificate_enabled
    into v_pass_mark, v_cert_enabled
  from public.courses
  where id = new.course_id;

  insert into public.progress (user_id, course_id, activity, best_score, attempts_count, last_attempt_at, completed)
  values (new.user_id, new.course_id, new.activity, new.score, 1, new.completed_at, new.score >= v_pass_mark)
  on conflict (user_id, course_id, activity) do update set
    best_score = greatest(progress.best_score, excluded.best_score),
    attempts_count = progress.attempts_count + 1,
    last_attempt_at = excluded.last_attempt_at,
    completed = progress.completed or excluded.completed;

  insert into public.enrollments (user_id, course_id)
  values (new.user_id, new.course_id)
  on conflict (user_id, course_id) do nothing;

  select count(*), coalesce(avg(best_score), 0)::int
    into v_passed_count, v_avg
  from public.progress
  where user_id = new.user_id
    and course_id = new.course_id
    and activity in ('flashcards', 'quiz', 'matching', 'crossword')
    and completed;

  if v_cert_enabled and v_passed_count >= v_required then
    insert into public.certificates (user_id, course_id, final_score)
    values (new.user_id, new.course_id, v_avg)
    on conflict (user_id, course_id) do nothing;

    update public.enrollments
      set completed_at = coalesce(completed_at, now())
    where user_id = new.user_id and course_id = new.course_id;
  end if;

  return new;
end;
$$;

create trigger attempts_after_insert
  after insert on public.attempts
  for each row execute function public.after_attempt_insert();

-- Public certificate verification. Returns only the minimum data needed.
create or replace function public.verify_certificate(p_code text)
returns table (
  full_name text,
  course_title text,
  issued_at timestamptz,
  final_score int
)
language sql
stable
security definer
set search_path = public
as $$
  select p.full_name, c.title, ce.issued_at, ce.final_score
  from public.certificates ce
  join public.profiles p on p.id = ce.user_id
  join public.courses c on c.id = ce.course_id
  where ce.verify_code = p_code;
$$;

revoke all on function public.verify_certificate(text) from public;
grant execute on function public.verify_certificate(text) to anon, authenticated;

-- Admin dashboard aggregates.
create or replace function public.admin_stats()
returns jsonb
language sql
stable
security definer
set search_path = public
as $$
  select case
    when public.is_staff() then jsonb_build_object(
      'users', (select count(*) from public.profiles),
      'courses', (select count(*) from public.courses where status = 'published'),
      'attempts_7d', (select count(*) from public.attempts where completed_at > now() - interval '7 days'),
      'certificates', (select count(*) from public.certificates),
      'avg_score', (select coalesce(avg(score), 0)::int from public.attempts),
      'by_activity', (
        select jsonb_object_agg(activity, cnt)
        from (select activity, count(*) as cnt from public.attempts group by activity) s
      )
    )
    else null
  end;
$$;

revoke all on function public.admin_stats() from public;
grant execute on function public.admin_stats() to authenticated;
