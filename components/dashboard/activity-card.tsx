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
        'group flex flex-col rounded border border-line bg-surface p-5 transition hover:-translate-y-0.5 hover:border-accent-line hover:shadow-soft',
        className,
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <h3 className="text-base font-bold text-body group-hover:text-accent">{title}</h3>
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
      <p className="mt-2 flex-1 text-sm leading-relaxed text-muted">{description}</p>
      {score != null && (
        <p className="mt-4 text-xs font-semibold text-muted">
          Best score <span className="text-body">{score}%</span>
        </p>
      )}
    </Link>
  );
}
