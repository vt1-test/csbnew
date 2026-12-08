import Link from 'next/link';
import type { Metadata } from 'next';
import { requireStaff } from '@/lib/auth';
import { StatsCards } from '@/components/admin/stats-cards';
import { RecentAttempts, type RecentAttemptRow } from '@/components/dashboard/recent-attempts';
import type { ActivityType, AdminStats, Profile } from '@/lib/types';

export const metadata: Metadata = { title: 'Admin overview' };
export const dynamic = 'force-dynamic';

const ACTIVITY_ORDER: ActivityType[] = [
  'flashcards',
  'quiz',
  'matching',
  'crossword',
  'adventure',
  'glossary',
];

export default async function AdminOverviewPage() {
  const { supabase, profile } = await requireStaff();

  const [{ data: statsData }, { data: attempts }, { data: courses }] = await Promise.all([
    supabase.rpc('admin_stats'),
    supabase
      .from('attempts')
      .select('*')
      .order('completed_at', { ascending: false })
      .limit(10),
    supabase.from('courses').select('id, title, status').order('title'),
  ]);

  const stats = (statsData ?? null) as AdminStats | null;

  const userIds = [...new Set((attempts ?? []).map((attempt) => attempt.user_id))];
  const { data: profiles } =
    userIds.length > 0
      ? await supabase.from('profiles').select('id, full_name, email').in('id', userIds)
      : { data: [] as Pick<Profile, 'id' | 'full_name' | 'email'>[] };

  const profileById = new Map(
    ((profiles ?? []) as Pick<Profile, 'id' | 'full_name' | 'email'>[]).map((row) => [row.id, row]),
  );
  const courseById = new Map(
    ((courses ?? []) as { id: string; title: string; status: string }[]).map((course) => [
      course.id,
      course,
    ]),
  );

  const recent: RecentAttemptRow[] = (attempts ?? []).map((attempt) => ({
    id: attempt.id,
    activity: attempt.activity as ActivityType,
    score: attempt.score,
    passed: attempt.passed,
    completed_at: attempt.completed_at,
    courses: courseById.get(attempt.course_id)
      ? { title: courseById.get(attempt.course_id)!.title }
      : null,
    profiles: profileById.get(attempt.user_id)
      ? {
          full_name:
            profileById.get(attempt.user_id)?.full_name ??
            profileById.get(attempt.user_id)?.email ??
            null,
        }
      : null,
  }));

  const maxActivity = Math.max(1, ...ACTIVITY_ORDER.map((key) => stats?.by_activity?.[key] ?? 0));

  return (
    <main className="px-4 py-8 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow">Staff console</p>
          <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-body">
            Welcome, {profile.full_name?.split(' ')[0] ?? 'team'}
          </h1>
          <p className="mt-1 text-sm text-muted">
            Course health, learner activity and quick actions in one place.
          </p>
        </div>
        <div className="flex gap-2">
          <Link
            href="/admin/courses"
            className="rounded border border-body bg-surface px-4 py-2.5 text-sm font-bold text-body transition hover:bg-canvas"
          >
            Manage courses
          </Link>
          <Link
            href="/admin/courses/new"
            className="rounded bg-brand-600 px-4 py-2.5 text-sm font-bold text-white transition hover:bg-brand-700"
          >
            New course
          </Link>
        </div>
      </div>

      <div className="mt-6">
        <StatsCards stats={stats} />
      </div>

      <div className="mt-8 grid gap-6 xl:grid-cols-[minmax(0,1fr)_360px]">
        <section>
          <div className="flex items-end justify-between gap-3">
            <h2 className="text-lg font-extrabold tracking-tight text-body">Recent attempts</h2>
            <span className="text-xs font-semibold text-muted">Latest 10 across all learners</span>
          </div>
          <div className="mt-3">
            <RecentAttempts
              attempts={recent}
              showLearner
              emptyMessage="No attempts recorded yet. Learners will appear here after their first activity."
            />
          </div>
        </section>

        <section className="space-y-4">
          <div className="rounded border border-line bg-surface p-5">
            <h2 className="font-bold text-body">Attempts by activity</h2>
            {stats?.by_activity ? (
              <ul className="mt-4 space-y-3">
                {ACTIVITY_ORDER.map((activity) => {
                  const value = stats.by_activity?.[activity] ?? 0;
                  return (
                    <li key={activity}>
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-semibold capitalize text-body-soft">
                          {activity === 'flashcards' ? 'Flash cards' : activity}
                        </span>
                        <span className="tabular-nums text-muted">{value}</span>
                      </div>
                      <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-subtle">
                        <div
                          className="h-full rounded-full bg-brand-600"
                          style={{ width: `${Math.round((value / maxActivity) * 100)}%` }}
                        />
                      </div>
                    </li>
                  );
                })}
              </ul>
            ) : (
              <p className="mt-3 text-sm text-muted">No attempt data yet.</p>
            )}
          </div>

          <div className="rounded border border-line bg-surface p-5">
            <h2 className="font-bold text-body">Courses</h2>
            <ul className="mt-3 space-y-2 text-sm">
              {((courses ?? []) as { id: string; title: string; status: string }[]).map((course) => (
                <li key={course.id} className="flex items-center justify-between gap-2">
                  <Link
                    href={`/admin/courses/${course.id}`}
                    className="truncate font-semibold text-accent hover:underline"
                  >
                    {course.title}
                  </Link>
                  <span className="shrink-0 rounded bg-subtle px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-muted">
                    {course.status}
                  </span>
                </li>
              ))}
              {(courses ?? []).length === 0 && (
                <li className="text-sm text-muted">No courses yet.</li>
              )}
            </ul>
          </div>
        </section>
      </div>
    </main>
  );
}
