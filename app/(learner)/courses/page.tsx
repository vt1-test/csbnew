import Link from 'next/link';
import type { Metadata } from 'next';
import { requireUser } from '@/lib/auth';
import { REQUIRED_ACTIVITIES } from '@/lib/certificates';
import { CourseThumb } from '@/components/courses/course-thumb';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Icon } from '@/components/ui/icons';
import type { Course, Progress as ProgressRow } from '@/lib/types';
import { pluralize } from '@/lib/utils';

export const metadata: Metadata = { title: 'Courses' };
export const dynamic = 'force-dynamic';

export default async function CoursesPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string | string[] }>;
}) {
  const params = await searchParams;
  const query = (Array.isArray(params.q) ? params.q[0] : params.q ?? '').trim();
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
  const progressRows = (progress ?? []) as ProgressRow[];

  const allCourses = (courses ?? []) as Course[];
  const normalisedQuery = query.toLowerCase();
  const filteredCourses = normalisedQuery
    ? allCourses.filter((course) =>
        `${course.title} ${course.description ?? ''}`.toLowerCase().includes(normalisedQuery),
      )
    : allCourses;

  return (
    <main>
      <div className="border-b border-ink-200 bg-white">
        <div className="container-page py-8">
          <p className="eyebrow">Catalogue</p>
          <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-ink-900 sm:text-[34px]">
            Courses
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-ink-600">
            Every course pairs a glossary with six practice formats. Pass the four core activities to
            unlock a certificate.
          </p>

          <form action="/courses" role="search" className="mt-5 flex max-w-xl gap-2">
            <div className="relative min-w-0 flex-1">
              <label htmlFor="catalogue-search" className="sr-only">
                Search courses
              </label>
              <Icon
                name="search"
                className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-500"
              />
              <input
                id="catalogue-search"
                name="q"
                type="search"
                defaultValue={query}
                placeholder="Search by course title or description"
                className="w-full rounded-full border border-ink-900 bg-white py-2.5 pl-10 pr-4 text-sm text-ink-900 placeholder:text-ink-500 focus:border-brand-600 focus:outline-none focus:ring-2 focus:ring-brand-100"
              />
            </div>
            <button
              type="submit"
              className="rounded bg-brand-600 px-5 py-2.5 text-sm font-bold text-white transition hover:bg-brand-700"
            >
              Search
            </button>
          </form>
        </div>
      </div>

      <div className="container-page py-8">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-sm font-semibold text-ink-600">
            {filteredCourses.length} {filteredCourses.length === 1 ? 'course' : 'courses'}
            {query && (
              <>
                {' '}
                for <span className="text-ink-900">“{query}”</span>
              </>
            )}
          </p>
          {query && (
            <Link href="/courses" className="text-sm font-bold text-brand-700 hover:underline">
              Clear search
            </Link>
          )}
        </div>

        {filteredCourses.length === 0 ? (
          <div className="mt-4 rounded border border-dashed border-ink-300 bg-white px-6 py-12 text-center">
            {query ? (
              <>
                <p className="font-bold text-ink-900">No courses match “{query}”</p>
                <p className="mt-1 text-sm text-ink-500">
                  Try a broader term, or clear the search to see the full catalogue.
                </p>
                <Link
                  href="/courses"
                  className="mt-4 inline-block rounded border border-ink-900 px-4 py-2 text-sm font-bold text-ink-900 hover:bg-ink-50"
                >
                  Clear search
                </Link>
              </>
            ) : (
              <>
                <p className="font-bold text-ink-900">No published courses yet</p>
                <p className="mt-1 text-sm text-ink-500">
                  An administrator needs to publish a course before learners can open it.
                </p>
              </>
            )}
          </div>
        ) : (
          <div className="mt-4 grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
            {filteredCourses.map((course) => {
              const rows = progressRows.filter((row) => row.course_id === course.id);
              const passed = REQUIRED_ACTIVITIES.filter((activity) =>
                rows.some((row) => row.activity === activity && row.completed),
              ).length;
              const started = enrolled.has(course.id) || rows.length > 0;
              const percent = Math.round((passed / REQUIRED_ACTIVITIES.length) * 100);

              return (
                <article
                  key={course.id}
                  className="group flex flex-col overflow-hidden rounded border border-ink-200 bg-white transition hover:shadow-soft"
                >
                  <CourseThumb title={course.title} className="aspect-video border-b border-ink-200" />

                  <div className="flex flex-1 flex-col p-5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-bold uppercase tracking-wide text-ink-500">
                        {pluralize(termCounts.get(course.id) ?? 0, 'term')} · 6 activities
                      </span>
                      {passed === REQUIRED_ACTIVITIES.length ? (
                        <Badge variant="success">Certified</Badge>
                      ) : started ? (
                        <Badge variant="info">
                          {passed}/{REQUIRED_ACTIVITIES.length} core
                        </Badge>
                      ) : (
                        <Badge variant="outline">New</Badge>
                      )}
                    </div>

                    <h2 className="mt-2 text-lg font-extrabold leading-snug tracking-tight text-ink-900">
                      <Link href={`/courses/${course.slug}`} className="hover:text-brand-700">
                        {course.title}
                      </Link>
                    </h2>
                    <p className="mt-2 line-clamp-2 flex-1 text-sm leading-relaxed text-ink-600">
                      {course.description ?? 'Open the course to review its glossary and activities.'}
                    </p>

                    {started && (
                      <div className="mt-4">
                        <div className="flex items-center gap-2">
                          <Progress value={percent} className="flex-1" />
                          <span className="text-xs font-bold tabular-nums text-ink-700">{percent}%</span>
                        </div>
                      </div>
                    )}

                    <div className="mt-4 flex items-center justify-between border-t border-ink-100 pt-3">
                      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-ink-500">
                        <Icon name="shield" className="h-4 w-4" />
                        {course.certificate_enabled ? 'Certificate' : 'No certificate'}
                      </span>
                      <Link
                        href={`/courses/${course.slug}`}
                        className="inline-flex items-center gap-1 text-sm font-bold text-brand-700 hover:underline"
                      >
                        {started ? 'Continue' : 'Open course'}
                        <Icon name="arrow" className="h-4 w-4" />
                      </Link>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </main>
  );
}
