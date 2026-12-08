import Link from 'next/link';
import type { Metadata } from 'next';
import { requireUser } from '@/lib/auth';
import { REQUIRED_ACTIVITIES, isCourseComplete } from '@/lib/certificates';
import { RecentAttempts, type RecentAttemptRow } from '@/components/dashboard/recent-attempts';
import { CourseThumb } from '@/components/courses/course-thumb';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Icon } from '@/components/ui/icons';
import type { ActivityType, Course, Progress as ProgressRow } from '@/lib/types';
import { pluralize } from '@/lib/utils';

export const metadata: Metadata = { title: 'Dashboard' };
export const dynamic = 'force-dynamic';

export default async function DashboardPage() {
  const { supabase, user, profile } = await requireUser();

  const [{ data: enrollments }, { data: progress }, { data: certificates }, { data: attempts }, { data: courses }] =
    await Promise.all([
      supabase.from('enrollments').select('*').eq('user_id', user.id),
      supabase.from('progress').select('*').eq('user_id', user.id),
      supabase.from('certificates').select('*').eq('user_id', user.id),
      supabase
        .from('attempts')
        .select('*')
        .eq('user_id', user.id)
        .order('completed_at', { ascending: false })
        .limit(8),
      supabase.from('courses').select('*').eq('status', 'published').order('title'),
    ]);

  const courseList = (courses ?? []) as Course[];
  const progressRows = (progress ?? []) as ProgressRow[];
  const courseById = new Map(courseList.map((course) => [course.id, course]));
  const enrolledIds = new Set((enrollments ?? []).map((row) => row.course_id));

  const enrolledCourses = courseList.filter((course) => enrolledIds.has(course.id));
  const recommended = courseList.filter((course) => !enrolledIds.has(course.id)).slice(0, 3);

  const requiredDone = progressRows.filter(
    (row) => row.completed && REQUIRED_ACTIVITIES.includes(row.activity),
  ).length;
  const averageScore =
    progressRows.length > 0
      ? Math.round(progressRows.reduce((sum, row) => sum + row.best_score, 0) / progressRows.length)
      : 0;

  const recent: RecentAttemptRow[] = (attempts ?? []).map((attempt) => ({
    id: attempt.id,
    activity: attempt.activity as ActivityType,
    score: attempt.score,
    passed: attempt.passed,
    completed_at: attempt.completed_at,
    courses: courseById.get(attempt.course_id)
      ? { title: courseById.get(attempt.course_id)!.title }
      : null,
  }));

  const firstName = profile.full_name?.split(' ')[0] ?? 'there';

  return (
    <main>
      <div className="border-b border-line bg-surface">
        <div className="container-page flex flex-wrap items-end justify-between gap-4 py-8">
          <div>
            <p className="eyebrow">My learning</p>
            <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-body sm:text-[34px]">
              Welcome back, {firstName}
            </h1>
            <p className="mt-2 max-w-xl text-sm leading-relaxed text-muted">
              Keep the streak going — every activity is generated from the same glossary.
            </p>
          </div>
          <Link
            href="/courses"
            className="rounded border border-body bg-surface px-4 py-2.5 text-sm font-bold text-body transition hover:bg-canvas"
          >
            Browse courses
          </Link>
        </div>
      </div>

      <div className="container-page space-y-10 py-8 lg:py-10">
        <section className="grid grid-cols-2 gap-3 md:grid-cols-4" aria-label="Your stats">
          <Stat label="Courses started" value={enrolledCourses.length} />
          <Stat label="Core activities passed" value={requiredDone} />
          <Stat label="Certificates earned" value={certificates?.length ?? 0} />
          <Stat label="Average best score" value={`${averageScore}%`} />
        </section>

        <section>
          <div className="flex items-end justify-between gap-3">
            <div>
              <h2 className="text-xl font-extrabold tracking-tight text-body">Continue learning</h2>
              <p className="mt-1 text-sm text-muted">
                {enrolledCourses.length > 0
                  ? 'Pick up where you left off.'
                  : 'Start a course to see it here.'}
              </p>
            </div>
            {enrolledCourses.length > 0 && (
              <Link href="/courses" className="shrink-0 text-sm font-bold text-accent hover:underline">
                All courses
              </Link>
            )}
          </div>

          {enrolledCourses.length === 0 ? (
            <div className="mt-4 flex flex-col items-center rounded border border-dashed border-line-strong bg-surface px-6 py-12 text-center">
              <span className="flex h-12 w-12 items-center justify-center rounded-full bg-accent-soft text-accent">
                <Icon name="courses" className="h-6 w-6" />
              </span>
              <p className="mt-3 font-bold text-body">No courses yet</p>
              <p className="mt-1 max-w-sm text-sm text-muted">
                Browse the catalogue and open a course to begin. Your progress will appear here.
              </p>
              <Link
                href="/courses"
                className="mt-5 rounded bg-brand-600 px-4 py-2.5 text-sm font-bold text-white transition hover:bg-brand-700"
              >
                Find a course
              </Link>
            </div>
          ) : (
            <div className="mt-4 grid gap-4 md:grid-cols-2">
              {enrolledCourses.map((course) => {
                const rows = progressRows.filter((row) => row.course_id === course.id);
                const complete = isCourseComplete(rows);
                const done = REQUIRED_ACTIVITIES.filter((activity) =>
                  rows.some((row) => row.activity === activity && row.completed),
                ).length;
                const percent = Math.round((done / REQUIRED_ACTIVITIES.length) * 100);

                return (
                  <Link
                    key={course.id}
                    href={`/courses/${course.slug}`}
                    className="group flex overflow-hidden rounded border border-line bg-surface transition hover:shadow-soft"
                  >
                    <CourseThumb
                      title={course.title}
                      className="hidden w-32 shrink-0 self-stretch border-r border-line sm:block"
                    />
                    <div className="flex min-w-0 flex-1 flex-col p-5">
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <h3 className="pr-2 text-base font-extrabold leading-snug tracking-tight text-body group-hover:text-accent">
                          {course.title}
                        </h3>
                        {complete ? (
                          <Badge variant="success">Completed</Badge>
                        ) : (
                          <Badge variant="info">{done}/{REQUIRED_ACTIVITIES.length} core</Badge>
                        )}
                      </div>
                      <p className="mt-1 line-clamp-2 text-sm text-muted">
                        {course.description ?? 'Open the course to see its activities.'}
                      </p>
                      <div className="mt-auto pt-4">
                        <div className="flex items-center gap-3">
                          <Progress value={percent} className="flex-1" />
                          <span className="text-xs font-bold tabular-nums text-body-soft">{percent}%</span>
                        </div>
                        <p className="mt-2 text-xs text-muted">
                          Pass mark {course.pass_mark}% · {pluralize(rows.length, 'activity attempt')}
                        </p>
                      </div>
                    </div>
                  </Link>
                );
              })}
            </div>
          )}
        </section>

        {recommended.length > 0 && (
          <section>
            <div className="flex items-end justify-between gap-3">
              <h2 className="text-xl font-extrabold tracking-tight text-body">Recommended for you</h2>
              <span className="text-xs font-semibold text-muted">Not started</span>
            </div>
            <div
              className={`mt-4 grid gap-4 sm:grid-cols-2 ${
                recommended.length >= 2 ? 'lg:grid-cols-3' : ''
              }`}
            >
              {recommended.map((course) => (
                <Link
                  key={course.id}
                  href={`/courses/${course.slug}`}
                  className="group flex flex-col overflow-hidden rounded border border-line bg-surface transition hover:shadow-soft"
                >
                  <CourseThumb
                    title={course.title}
                    className="aspect-video border-b border-line"
                  />
                  <div className="flex flex-1 flex-col p-5">
                    <h3 className="text-base font-extrabold leading-snug tracking-tight text-body group-hover:text-accent">
                      {course.title}
                    </h3>
                    <p className="mt-2 line-clamp-2 flex-1 text-sm leading-relaxed text-muted">
                      {course.description ?? 'A new course is waiting for you.'}
                    </p>
                    <div className="mt-4 flex items-center justify-between border-t border-line pt-3">
                      <span className="text-xs font-semibold text-muted">
                        6 activities · Pass {course.pass_mark}%
                      </span>
                      <Icon name="arrow" className="h-4 w-4 text-accent" />
                    </div>
                  </div>
                </Link>
              ))}

              {recommended.length < 3 && (
                <Link
                  href="/courses"
                  className="flex flex-col justify-between rounded border border-dashed border-line-strong bg-surface p-6 transition hover:border-brand-400 hover:bg-accent-soft/40"
                >
                  <div>
                    <span className="flex h-10 w-10 items-center justify-center rounded-full bg-accent-soft text-accent">
                      <Icon name="courses" className="h-5 w-5" />
                    </span>
                    <h3 className="mt-3 text-base font-extrabold tracking-tight text-body">
                      Browse the full catalogue
                    </h3>
                    <p className="mt-1 text-sm leading-relaxed text-muted">
                      See every published course and choose your next one.
                    </p>
                  </div>
                  <span className="mt-5 inline-flex items-center gap-1 text-sm font-bold text-accent">
                    View courses
                    <Icon name="arrow" className="h-4 w-4" />
                  </span>
                </Link>
              )}
            </div>
          </section>
        )}

        <section>
          <div className="flex items-end justify-between gap-3">
            <h2 className="text-xl font-extrabold tracking-tight text-body">Recent attempts</h2>
            {attempts && attempts.length > 0 && (
              <span className="text-xs font-semibold text-muted">Last {attempts.length}</span>
            )}
          </div>
          <div className="mt-4">
            <RecentAttempts
              attempts={recent}
              emptyMessage="No attempts yet. Open a course and try flash cards or the quiz."
            />
          </div>
        </section>
      </div>
    </main>
  );
}

function Stat({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="rounded border border-line bg-surface p-4 sm:p-5">
      <p className="text-[11px] font-bold uppercase tracking-wide text-muted">{label}</p>
      <p className="mt-1 text-3xl font-extrabold tabular-nums tracking-tight text-body">{value}</p>
    </div>
  );
}
