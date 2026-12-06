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
          <p className="text-xs font-semibold uppercase tracking-widest text-amber-600">Content</p>
          <h1 className="mt-1 text-3xl font-bold tracking-tight text-slate-900">Courses</h1>
          <p className="mt-1 text-sm text-slate-600">
            Create a course, add its glossary and publish it when it is ready.
          </p>
        </div>
        <Link
          href="/admin/courses/new"
          className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700"
        >
          New course
        </Link>
      </div>

      <div className="mt-6 overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm">
        <table className="w-full min-w-[820px] text-sm">
          <thead className="bg-slate-50 text-left text-xs uppercase tracking-wide text-slate-500">
            <tr>
              <th className="p-3 font-semibold">Course</th>
              <th className="p-3 font-semibold">Status</th>
              <th className="p-3 font-semibold">Terms</th>
              <th className="p-3 font-semibold">Learners</th>
              <th className="p-3 font-semibold">Certificates</th>
              <th className="p-3 font-semibold">Updated</th>
              <th className="p-3 font-semibold"></th>
            </tr>
          </thead>
          <tbody>
            {((courses ?? []) as Course[]).map((course) => (
              <tr key={course.id} className="border-t border-slate-100">
                <td className="p-3">
                  <Link
                    href={`/admin/courses/${course.id}`}
                    className="font-semibold text-slate-900 hover:text-indigo-700"
                  >
                    {course.title}
                  </Link>
                  <p className="text-xs text-slate-500">/courses/{course.slug}</p>
                </td>
                <td className="p-3">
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
                <td className="p-3 text-slate-600">{termCounts.get(course.id) ?? 0}</td>
                <td className="p-3 text-slate-600">{enrollmentCounts.get(course.id) ?? 0}</td>
                <td className="p-3 text-slate-600">{certificateCounts.get(course.id) ?? 0}</td>
                <td className="p-3 text-slate-500">{formatDate(course.updated_at)}</td>
                <td className="p-3 text-right">
                  <Link
                    href={`/admin/courses/${course.id}`}
                    className="font-semibold text-indigo-700 hover:underline"
                  >
                    Edit
                  </Link>
                </td>
              </tr>
            ))}
            {(courses ?? []).length === 0 && (
              <tr>
                <td colSpan={7} className="p-10 text-center text-slate-500">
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
