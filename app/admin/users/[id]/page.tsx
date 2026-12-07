import Link from 'next/link';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { requireAdmin } from '@/lib/auth';
import { RoleSelect } from '@/components/admin/role-select';
import { RecentAttempts, type RecentAttemptRow } from '@/components/dashboard/recent-attempts';
import { Badge } from '@/components/ui/badge';
import { REQUIRED_ACTIVITIES } from '@/lib/certificates';
import type { ActivityType, Certificate, Course, Progress } from '@/lib/types';
import { formatDate, formatDateTime, initials, pluralize } from '@/lib/utils';

export const metadata: Metadata = { title: 'User detail' };
export const dynamic = 'force-dynamic';

export default async function AdminUserDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const { supabase } = await requireAdmin();

  const { data: user } = await supabase.from('profiles').select('*').eq('id', id).maybeSingle();
  if (!user) notFound();

  const [{ data: enrollments }, { data: progress }, { data: certificates }, { data: attempts }, { data: courses }] =
    await Promise.all([
      supabase.from('enrollments').select('*').eq('user_id', id),
      supabase.from('progress').select('*').eq('user_id', id),
      supabase.from('certificates').select('*').eq('user_id', id),
      supabase
        .from('attempts')
        .select('*')
        .eq('user_id', id)
        .order('completed_at', { ascending: false })
        .limit(12),
      supabase.from('courses').select('*').order('title'),
    ]);

  const courseList = (courses ?? []) as Course[];
  const courseById = new Map(courseList.map((course) => [course.id, course]));
  const progressRows = (progress ?? []) as Progress[];
  const enrolledCourseIds = new Set((enrollments ?? []).map((row) => row.course_id));
  const relevantCourses = courseList.filter(
    (course) => enrolledCourseIds.has(course.id) || progressRows.some((row) => row.course_id === course.id),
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
  }));

  return (
    <main className="px-4 py-8 sm:px-6 lg:px-8">
      <Link
        href="/admin/users"
        className="inline-flex items-center gap-1 text-sm font-bold text-brand-700 hover:underline"
      >
        ← All users
      </Link>

      <div className="mt-3 flex flex-wrap items-start justify-between gap-4">
        <div className="flex items-center gap-4">
          <span className="flex h-14 w-14 items-center justify-center rounded-full bg-brand-50 text-lg font-extrabold text-brand-700">
            {initials(user.full_name, user.email)}
          </span>
          <div>
            <h1 className="text-3xl font-extrabold tracking-tight text-ink-900">
              {user.full_name ?? 'Unnamed learner'}
            </h1>
            <p className="text-sm text-ink-600">{user.email}</p>
            <p className="text-xs text-ink-500">
              Joined {formatDate(user.created_at)} · Last seen {formatDateTime(user.last_seen_at)}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <span className="text-xs font-bold uppercase tracking-wide text-ink-500">Role</span>
          <RoleSelect userId={user.id} role={user.role} />
        </div>
      </div>

      <section className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat label="Courses started" value={relevantCourses.length} />
        <Stat label="Activities recorded" value={progressRows.length} />
        <Stat label="Certificates" value={certificates?.length ?? 0} />
        <Stat label="Organisation" value={user.organisation ?? '—'} />
      </section>

      <div className="mt-8 grid gap-6 xl:grid-cols-[minmax(0,1fr)_380px]">
        <section>
          <h2 className="text-lg font-bold text-ink-900">Recent attempts</h2>
          <div className="mt-3">
            <RecentAttempts attempts={recent} emptyMessage="This learner has not attempted an activity yet." />
          </div>
        </section>

        <section className="space-y-4">
          <div className="rounded border border-ink-200 bg-white p-5">
            <h2 className="font-bold text-ink-900">Course progress</h2>
            {relevantCourses.length === 0 ? (
              <p className="mt-3 text-sm text-ink-500">No course activity yet.</p>
            ) : (
              <ul className="mt-3 space-y-4">
                {relevantCourses.map((course) => {
                  const rows = progressRows.filter((row) => row.course_id === course.id);
                  const done = REQUIRED_ACTIVITIES.filter((activity) =>
                    rows.some((row) => row.activity === activity && row.completed),
                  ).length;
                  const certificate = (certificates as Certificate[] | null)?.find(
                    (row) => row.course_id === course.id,
                  );
                  return (
                    <li key={course.id}>
                      <div className="flex items-start justify-between gap-2">
                        <Link
                          href={`/admin/courses/${course.id}`}
                          className="text-sm font-bold text-brand-700 hover:underline"
                        >
                          {course.title}
                        </Link>
                        {certificate ? (
                          <Badge variant="success">{certificate.final_score}%</Badge>
                        ) : (
                          <Badge variant="outline">
                            {done}/{REQUIRED_ACTIVITIES.length}
                          </Badge>
                        )}
                      </div>
                      <p className="mt-1 text-xs text-ink-500">
                        {pluralize(rows.length, 'activity')} recorded
                        {certificate ? ` · certificate ${certificate.verify_code}` : ''}
                      </p>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>

          <div className="rounded border border-ink-200 bg-white p-5 text-xs leading-relaxed text-ink-600">
            <h2 className="text-sm font-bold text-ink-900">Account</h2>
            <dl className="mt-3 space-y-2">
              <div className="flex justify-between gap-3">
                <dt className="text-ink-500">User ID</dt>
                <dd className="font-mono text-[10px] text-ink-700">{user.id}</dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-ink-500">Role</dt>
                <dd className="font-bold capitalize text-ink-800">{user.role}</dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-ink-500">Updated</dt>
                <dd className="text-ink-700">{formatDateTime(user.updated_at)}</dd>
              </div>
            </dl>
          </div>
        </section>
      </div>
    </main>
  );
}

function Stat({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="rounded border border-ink-200 bg-white p-5">
      <p className="text-[11px] font-bold uppercase tracking-wide text-ink-500">{label}</p>
      <p className="mt-2 truncate text-2xl font-extrabold tabular-nums tracking-tight text-ink-900">{value}</p>
    </div>
  );
}
