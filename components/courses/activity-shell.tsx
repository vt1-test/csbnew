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
    <main className="bg-surface">
      <div className="no-print border-b border-line bg-canvas">
        <div className="container-page py-7">
          <nav className="flex flex-wrap items-center gap-1.5 text-xs" aria-label="Breadcrumb">
            <Link href="/courses" className="font-semibold text-muted transition hover:text-accent">
              Courses
            </Link>
            <Icon name="chevron" className="h-3 w-3 text-faint" />
            <Link
              href={`/courses/${course.slug}`}
              className="max-w-[240px] truncate font-semibold text-muted transition hover:text-accent"
            >
              {course.title}
            </Link>
            <Icon name="chevron" className="h-3 w-3 text-faint" />
            <span className="text-muted">{title}</span>
          </nav>

          <div className="mt-3 flex flex-wrap items-center gap-3">
            <h1 className="text-3xl font-extrabold tracking-tight text-body">{title}</h1>
            <Badge variant="info">Pass mark {course.pass_mark}%</Badge>
          </div>
          <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-muted">{description}</p>
        </div>
      </div>

      <div className="container-page py-7 lg:py-8">{children}</div>
    </main>
  );
}
