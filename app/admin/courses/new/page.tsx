import Link from 'next/link';
import type { Metadata } from 'next';
import { requireStaff } from '@/lib/auth';
import { NewCourseForm } from '@/components/admin/new-course-form';

export const metadata: Metadata = { title: 'New course' };
export const dynamic = 'force-dynamic';

export default async function NewCoursePage() {
  await requireStaff();

  return (
    <main className="px-4 py-8 sm:px-6 lg:px-8">
      <Link
        href="/admin/courses"
        className="inline-flex items-center gap-1 text-sm font-bold text-brand-700 hover:underline"
      >
        ← All courses
      </Link>
      <h1 className="mt-2 text-3xl font-extrabold tracking-tight text-ink-900">New course</h1>
      <p className="mt-1 max-w-2xl text-sm text-ink-600">
        Courses start as drafts. Add terms, preview the activities, then publish when the glossary is
        ready.
      </p>

      <div className="mt-6">
        <NewCourseForm />
      </div>
    </main>
  );
}
