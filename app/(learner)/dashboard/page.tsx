import Link from 'next/link';
import type { Metadata } from 'next';
import { requireUser } from '@/lib/auth';
import { REQUIRED_ACTIVITIES, isCourseComplete } from '@/lib/certificates';
import { ProgressRing } from '@/components/dashboard/progress-ring';
import { RecentAttempts, type RecentAttemptRow } from '@/components/dashboard/recent-attempts';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import type { ActivityType, Course, Progress } from '@/lib/types';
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
  const progressRows = (progress ?? []) as Progress[];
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
    <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-widest text-indigo-600">
            Your learning
          </p>
          <h1 className="mt-1 text-3xl font-bold tracking-tight">Welcome back, {firstName}</h1>
          <p className="mt-1 text-sm text-slate-600">
            Keep the streak going — every activity is generated from the same glossary.
          </p>
        </div>
        <Link href="/courses">
          <Button variant="secondary">Browse courses</Button>
        </Link>
      </div>

      <section className="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-4" aria-label="Your stats">
        <Stat label="Courses started" value={enrolledCourses.length} />
        <Stat label="Core activities passed" value={requiredDone} />
        <Stat label="Certificates earned" value={certificates?.length ?? 0} />
        <Stat label="Average best score" value={`${averageScore}%`} />
      </section>

      <section className="mt-10">
        <div className="flex items-end justify-between gap-3">
          <div>
            <h2 className="text-xl font-bold tracking-tight">Continue learning</h2>
            <p className="text-sm text-slate-600">
              {enrolledCourses.length > 0
                ? 'Pick up where you left off.'
                : 'Start a course to see it here.'}
            </p>
          </div>
          {enrolledCourses.length > 0 && (
            <Link href="/courses" className="text-sm font-semibold text-indigo-700 hover:underline">
              All courses
            </Link>
          )}
        </div>

        {enrolledCourses.length === 0 ? (
          <div className="mt-4 rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center">
            <p className="font-semibold text-slate-800">No courses yet</p>
            <p className="mt-1 text-sm text-slate-600">
              Browse the catalogue and open a course to begin.
            </p>
            <Link href="/courses" className="mt-4 inline-block">
              <Button>Find a course</Button>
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
                  className="group flex items-start gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:border-indigo-300 hover:shadow-md"
                >
                  <ProgressRing value={percent} />
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <h3 className="font-semibold text-slate-900 group-hover:text-indigo-700">
                        {course.title}
                      </h3>
                      {complete ? (
                        <Badge variant="success">Completed</Badge>
                      ) : (
                        <Badge variant="info">
                          {done}/{REQUIRED_ACTIVITIES.length} core
                        </Badge>
                      )}
                    </div>
                    <p className="mt-1 line-clamp-2 text-sm text-slate-600">
                      {course.description ?? 'Open the course to see its activities.'}
                    </p>
                    <p className="mt-3 text-xs font-medium text-slate-500">
                      Pass mark {course.pass_mark}% · {pluralize(rows.length, 'activity attempt')}
                    </p>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </section>

      {recommended.length > 0 && (
        <section className="mt-10">
          <h2 className="text-xl font-bold tracking-tight">Recommended for you</h2>
          <div className="mt-4 grid gap-4 md:grid-cols-3">
            {recommended.map((course) => (
              <Link
                key={course.id}
                href={`/courses/${course.slug}`}
                className="group rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:border-indigo-300 hover:shadow-md"
              >
                <h3 className="font-semibold text-slate-900 group-hover:text-indigo-700">
                  {course.title}
                </h3>
                <p className="mt-1 line-clamp-3 text-sm leading-relaxed text-slate-600">
                  {course.description ?? 'A new course is waiting for you.'}
                </p>
                <span className="mt-4 inline-block text-xs font-semibold text-indigo-700">
                  Open course →
                </span>
              </Link>
            ))}
          </div>
        </section>
      )}

      <section className="mt-10">
        <div className="flex items-end justify-between gap-3">
          <h2 className="text-xl font-bold tracking-tight">Recent attempts</h2>
          {attempts && attempts.length > 0 && (
            <span className="text-xs font-medium text-slate-500">Last {attempts.length}</span>
          )}
        </div>
        <div className="mt-4">
          <RecentAttempts
            attempts={recent}
            emptyMessage="No attempts yet. Open a course and try flash cards or the quiz."
          />
        </div>
      </section>
    </main>
  );
}

function Stat({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">{label}</p>
      <p className="mt-2 text-3xl font-bold tracking-tight text-slate-900">{value}</p>
    </div>
  );
}
