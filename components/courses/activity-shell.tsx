import Link from 'next/link';
import type { Course } from '@/lib/types';
import { Badge } from '@/components/ui/badge';

export function ActivityShell({
  course,
  title,
  description,
  children,
}: {
  course: Course;
  title: string;
  description: string;
  children: React.ReactNode;
}) {
  return (
    <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="no-print">
        <Link
          href={`/courses/${course.slug}`}
          className="text-sm font-medium text-indigo-700 hover:underline"
        >
          ← {course.title}
        </Link>
        <div className="mt-2 flex flex-wrap items-center gap-3">
          <h1 className="text-3xl font-bold tracking-tight">{title}</h1>
          <Badge variant="info">Pass mark {course.pass_mark}%</Badge>
        </div>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-600">{description}</p>
      </div>

      <div className="mt-6">{children}</div>
    </main>
  );
}
