import Link from 'next/link';
import type { Metadata } from 'next';
import { requireUser } from '@/lib/auth';
import { REQUIRED_ACTIVITIES } from '@/lib/certificates';
import { Badge } from '@/components/ui/badge';
import type { Course, Progress } from '@/lib/types';
import { pluralize } from '@/lib/utils';

export const metadata: Metadata = { title: 'Courses' };
export const dynamic = 'force-dynamic';

export default async function CoursesPage() {
  const { supabase, user } = await requireUser();

  const [{ data: courses }, { data: terms }, { data: progress }, { data: enrollments }] =
    await Promise.all([
      supabase.from('courses').select('*').eq('status', 'published').order('title'),
      supabase.from('terms').select('course_id'),
      supabase.from('progress').select('*').eq('user_id', user.id),
      supabase.from('enrollments').select('course_id').eq('user_id', user.id),
    ]);

  const termCounts = new Map<string, number>();
  (terms ?? []).forEach((term) => {
    termCounts.set(term.course_id, (termCounts.get(term.course_id) ?? 0) + 1);
  });
  const enrolled = new Set((enrollments ?? []).map((row) => row.course_id));
  const progressRows = (progress ?? []) as Progress[];

  return (
    <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
      <div>
        <p className="text-xs font-semibold uppercase tracking-widest text-indigo-600">Catalogue</p>
        <h1 className="mt-1 text-3xl font-bold tracking-tight">Courses</h1>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-600">
          Every course pairs a glossary with six practice formats. Pass the four core activities to
          unlock a certificate.
        </p>
      </div>

      {(courses ?? []).length === 0 ? (
        <div className="mt-8 rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center">
          <p className="font-semibold text-slate-800">No published courses yet</p>
          <p className="mt-1 text-sm text-slate-600">
            An administrator needs to publish a course before learners can open it.
          </p>
        </div>
      ) : (
        <div className="mt-8 grid gap-5 md:grid-cols-2">
          {((courses ?? []) as Course[]).map((course) => {
            const rows = progressRows.filter((row) => row.course_id === course.id);
            const passed = REQUIRED_ACTIVITIES.filter((activity) =>
              rows.some((row) => row.activity === activity && row.completed),
            ).length;
            const started = enrolled.has(course.id) || rows.length > 0;

            return (
              <article
                key={course.id}
                className="flex flex-col rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h2 className="text-xl font-bold tracking-tight text-slate-900">{course.title}</h2>
                    <p className="mt-1 text-xs font-medium text-slate-500">
                      {pluralize(termCounts.get(course.id) ?? 0, 'term')} · 6 activities · Pass mark{' '}
                      {course.pass_mark}%
                    </p>
                  </div>
                  {passed === REQUIRED_ACTIVITIES.length ? (
                    <Badge variant="success">Certified</Badge>
                  ) : started ? (
                    <Badge variant="warning">
                      {passed}/{REQUIRED_ACTIVITIES.length} core
                    </Badge>
                  ) : (
                    <Badge variant="outline">New</Badge>
                  )}
                </div>

                <p className="mt-3 flex-1 text-sm leading-relaxed text-slate-600">
                  {course.description ?? 'Open the course to review its glossary and activities.'}
                </p>

                <div className="mt-5 flex items-center justify-between gap-3">
                  <span className="text-xs text-slate-500">
                    {course.certificate_enabled ? 'Certificate enabled' : 'No certificate'}
                  </span>
                  <Link
                    href={`/courses/${course.slug}`}
                    className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-indigo-700"
                  >
                    {started ? 'Continue' : 'Open course'}
                  </Link>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </main>
  );
}
