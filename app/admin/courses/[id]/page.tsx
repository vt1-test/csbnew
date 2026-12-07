import Link from 'next/link';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { requireStaff } from '@/lib/auth';
import { CourseForm } from '@/components/admin/course-form';
import { TermTable } from '@/components/admin/term-table';
import { CsvImport } from '@/components/admin/csv-import';
import { CrosswordPanel } from '@/components/admin/crossword-panel';
import { DeleteCourseButton } from '@/components/admin/delete-course-button';
import { Badge } from '@/components/ui/badge';
import type { Course, Term } from '@/lib/types';
import { formatDateTime } from '@/lib/utils';

export const dynamic = 'force-dynamic';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const { supabase } = await requireStaff();
  const { data } = await supabase.from('courses').select('title').eq('id', id).maybeSingle();
  return { title: data?.title ? `${data.title} — Admin` : 'Course' };
}

export default async function AdminCourseDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const { supabase, profile } = await requireStaff();

  const { data: courseData } = await supabase.from('courses').select('*').eq('id', id).maybeSingle();
  if (!courseData) notFound();
  const course = courseData as Course;

  const [{ data: terms }, enrollments, certificates, attempts, puzzles] = await Promise.all([
    supabase.from('terms').select('*').eq('course_id', id).order('sort_order', { ascending: true }),
    supabase
      .from('enrollments')
      .select('id', { count: 'exact', head: true })
      .eq('course_id', id),
    supabase
      .from('certificates')
      .select('id', { count: 'exact', head: true })
      .eq('course_id', id),
    supabase.from('attempts').select('id', { count: 'exact', head: true }).eq('course_id', id),
    supabase
      .from('crossword_puzzles')
      .select('id, seed, is_active, created_at')
      .eq('course_id', id)
      .eq('is_active', true)
      .order('created_at', { ascending: false })
      .limit(1),
  ]);

  const termList = (terms ?? []) as Term[];
  const activePuzzle = puzzles.data?.[0];
  const eligible = termList.filter((term) => term.crossword_eligible).length;

  return (
    <main className="px-4 py-8 sm:px-6 lg:px-8">
      <Link
        href="/admin/courses"
        className="inline-flex items-center gap-1 text-sm font-bold text-brand-700 hover:underline"
      >
        ← All courses
      </Link>

      <div className="mt-2 flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-3xl font-extrabold tracking-tight text-ink-900">{course.title}</h1>
            <Badge
              variant={
                course.status === 'published'
                  ? 'success'
                  : course.status === 'draft'
                    ? 'warning'
                    : 'default'
              }
            >
              {course.status}
            </Badge>
          </div>
          <p className="mt-1 text-sm text-ink-500">
            /courses/{course.slug} · updated {formatDateTime(course.updated_at)}
          </p>
        </div>
        <div className="flex gap-2">
          {course.status === 'published' && (
            <Link
              href={`/courses/${course.slug}`}
              className="rounded border border-brand-200 bg-white px-4 py-2.5 text-sm font-bold text-brand-700 transition hover:bg-brand-50"
            >
              Preview course
            </Link>
          )}
          {profile.role === 'admin' && (
            <DeleteCourseButton courseId={course.id} title={course.title} />
          )}
        </div>
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-[minmax(0,1fr)_340px]">
        <div className="space-y-6">
          <CourseForm course={course} />

          <section>
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div>
                <h2 className="text-xl font-bold tracking-tight text-ink-900">Glossary terms</h2>
                <p className="text-sm text-ink-600">
                  {termList.length} terms · {eligible} eligible for the crossword
                </p>
              </div>
              <CsvImport courseId={course.id} />
            </div>
            <div className="mt-3">
              <TermTable courseId={course.id} terms={termList} />
            </div>
          </section>
        </div>

        <aside className="space-y-4">
          <div className="rounded border border-ink-200 bg-white p-5">
            <h2 className="font-bold text-ink-900">At a glance</h2>
            <dl className="mt-3 space-y-2 text-sm">
              <div className="flex justify-between gap-3">
                <dt className="text-ink-500">Enrolled learners</dt>
                <dd className="font-bold tabular-nums text-ink-900">{enrollments.count ?? 0}</dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-ink-500">Attempts</dt>
                <dd className="font-bold tabular-nums text-ink-900">{attempts.count ?? 0}</dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-ink-500">Certificates</dt>
                <dd className="font-bold tabular-nums text-ink-900">{certificates.count ?? 0}</dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-ink-500">Pass mark</dt>
                <dd className="font-bold tabular-nums text-ink-900">{course.pass_mark}%</dd>
              </div>
            </dl>
          </div>

          <CrosswordPanel courseId={course.id} />

          <div className="rounded border border-ink-200 bg-white p-5 text-xs leading-relaxed text-ink-600">
            <h2 className="text-sm font-bold text-ink-900">Active puzzle</h2>
            {activePuzzle ? (
              <p className="mt-2">
                Saved layout · seed {activePuzzle.seed} · {formatDateTime(activePuzzle.created_at)}
              </p>
            ) : (
              <p className="mt-2">
                No saved layout. The learner page generates a stable fallback from eligible terms.
              </p>
            )}
          </div>

          <div className="rounded border border-ink-200 bg-ink-50 p-5 text-xs leading-relaxed text-ink-700">
            <h2 className="text-sm font-bold text-ink-900">Publishing checklist</h2>
            <ul className="mt-2 list-disc space-y-1 pl-4">
              <li>At least four terms for the quiz and adventure.</li>
              <li>Enough crossword-eligible terms to build a useful grid.</li>
              <li>Pass mark and certificate setting confirmed.</li>
              <li>Course status set to published.</li>
            </ul>
          </div>
        </aside>
      </div>
    </main>
  );
}
