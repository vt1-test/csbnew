import Link from 'next/link';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';

export function ActivityCard({
  href,
  title,
  description,
  score,
  completed,
  optional = false,
  className,
}: {
  href: string;
  title: string;
  description: string;
  score?: number | null;
  completed?: boolean;
  optional?: boolean;
  className?: string;
}) {
  return (
    <Link
      href={href}
      className={cn(
        'group flex flex-col rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:border-indigo-300 hover:shadow-md',
        className,
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <h3 className="text-base font-semibold text-slate-900 group-hover:text-indigo-700">{title}</h3>
        {optional ? (
          <Badge variant="outline">Bonus</Badge>
        ) : completed ? (
          <Badge variant="success">Passed</Badge>
        ) : score != null ? (
          <Badge variant="warning">In progress</Badge>
        ) : (
          <Badge>Not started</Badge>
        )}
      </div>
      <p className="mt-2 flex-1 text-sm leading-relaxed text-slate-600">{description}</p>
      {score != null && (
        <p className="mt-4 text-xs font-semibold text-slate-500">
          Best score <span className="text-slate-900">{score}%</span>
        </p>
      )}
    </Link>
  );
}
