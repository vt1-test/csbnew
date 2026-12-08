import Link from 'next/link';
import type { Metadata } from 'next';
import { requireStaff } from '@/lib/auth';
import { Badge } from '@/components/ui/badge';
import type { Course } from '@/lib/types';
import { formatDate } from '@/lib/utils';

export const metadata: Metadata = { title: 'Manage courses' };
export const dynamic = 'force-dynamic';

export default async function AdminCoursesPage() {
  const { supabase } = await requireStaff();

  const [{ data: courses }, { data: terms }, { data: enrollments }, { data: certificates }] =
    await Promise.all([
      supabase.from('courses').select('*').order('created_at', { ascending: false }),
      supabase.from('terms').select('course_id'),
      supabase.from('enrollments').select('course_id'),
      supabase.from('certificates').select('course_id'),
    ]);

  const countBy = (rows: { course_id: string }[] | null) => {
    const map = new Map<string, number>();
    (rows ?? []).forEach((row) => map.set(row.course_id, (map.get(row.course_id) ?? 0) + 1));
    return map;
  };

  const termCounts = countBy(terms);
  const enrollmentCounts = countBy(enrollments);
  const certificateCounts = countBy(certificates);

  return (
    <main className="px-4 py-8 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow">Content</p>
          <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-body">Courses</h1>
          <p className="mt-1 text-sm text-muted">
            Create a course, add its glossary and publish it when it is ready.
          </p>
        </div>
        <Link
          href="/admin/courses/new"
          className="rounded bg-brand-600 px-4 py-2.5 text-sm font-bold text-white transition hover:bg-brand-700"
        >
          New course
        </Link>
      </div>

      <div className="mt-6 overflow-x-auto rounded border border-line bg-surface">
        <table className="w-full min-w-[820px] text-sm">
          <thead className="border-b border-line bg-canvas text-left text-[11px] uppercase tracking-wide text-muted">
            <tr>
              <th className="px-4 py-3 font-bold">Course</th>
              <th className="px-4 py-3 font-bold">Status</th>
              <th className="px-4 py-3 font-bold">Terms</th>
              <th className="px-4 py-3 font-bold">Learners</th>
              <th className="px-4 py-3 font-bold">Certificates</th>
              <th className="px-4 py-3 font-bold">Updated</th>
              <th className="px-4 py-3 font-bold"></th>
            </tr>
          </thead>
          <tbody>
            {((courses ?? []) as Course[]).map((course) => (
              <tr key={course.id} className="border-t border-line first:border-t-0 hover:bg-canvas/60">
                <td className="px-4 py-3.5">
                  <Link
                    href={`/admin/courses/${course.id}`}
                    className="font-bold text-body hover:text-accent"
                  >
                    {course.title}
                  </Link>
                  <p className="text-xs text-muted">/courses/{course.slug}</p>
                </td>
                <td className="px-4 py-3.5">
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
                </td>
                <td className="px-4 py-3.5 tabular-nums text-muted">
                  {termCounts.get(course.id) ?? 0}
                </td>
                <td className="px-4 py-3.5 tabular-nums text-muted">
                  {enrollmentCounts.get(course.id) ?? 0}
                </td>
                <td className="px-4 py-3.5 tabular-nums text-muted">
                  {certificateCounts.get(course.id) ?? 0}
                </td>
                <td className="whitespace-nowrap px-4 py-3.5 text-muted">
                  {formatDate(course.updated_at)}
                </td>
                <td className="px-4 py-3.5 text-right">
                  <Link
                    href={`/admin/courses/${course.id}`}
                    className="font-bold text-accent hover:underline"
                  >
                    Edit
                  </Link>
                </td>
              </tr>
            ))}
            {(courses ?? []).length === 0 && (
              <tr>
                <td colSpan={7} className="p-10 text-center text-muted">
                  No courses yet. Create your first course to get started.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </main>
  );
}
