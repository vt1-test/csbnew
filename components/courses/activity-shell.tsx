import Link from 'next/link';
import type { Course } from '@/lib/types';
import { Badge } from '@/components/ui/badge';
import { Icon } from '@/components/ui/icons';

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
    <main className="bg-white">
      <div className="no-print border-b border-ink-200 bg-ink-50">
        <div className="container-page py-7">
          <nav className="flex flex-wrap items-center gap-1.5 text-xs" aria-label="Breadcrumb">
            <Link href="/courses" className="font-semibold text-ink-600 transition hover:text-brand-700">
              Courses
            </Link>
            <Icon name="chevron" className="h-3 w-3 text-ink-400" />
            <Link
              href={`/courses/${course.slug}`}
              className="max-w-[240px] truncate font-semibold text-ink-600 transition hover:text-brand-700"
            >
              {course.title}
            </Link>
            <Icon name="chevron" className="h-3 w-3 text-ink-400" />
            <span className="text-ink-500">{title}</span>
          </nav>

          <div className="mt-3 flex flex-wrap items-center gap-3">
            <h1 className="text-3xl font-extrabold tracking-tight text-ink-900">{title}</h1>
            <Badge variant="info">Pass mark {course.pass_mark}%</Badge>
          </div>
          <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-ink-600">{description}</p>
        </div>
      </div>

      <div className="container-page py-7 lg:py-8">{children}</div>
    </main>
  );
}
