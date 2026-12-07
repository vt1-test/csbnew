import { Icon } from '@/components/ui/icons';
import type { AdminStats } from '@/lib/types';

const ICONS = {
  Learners: 'users',
  'Published courses': 'courses',
  'Attempts (7 days)': 'play',
  Certificates: 'award',
  'Average score': 'shield',
} as const;

export function StatsCards({ stats }: { stats: AdminStats | null }) {
  const cards = [
    { label: 'Learners', value: stats?.users ?? 0 },
    { label: 'Published courses', value: stats?.courses ?? 0 },
    { label: 'Attempts (7 days)', value: stats?.attempts_7d ?? 0 },
    { label: 'Certificates', value: stats?.certificates ?? 0 },
    { label: 'Average score', value: `${stats?.avg_score ?? 0}%` },
  ] as const;

  return (
    <div className="grid gap-3 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-5">
      {cards.map((card) => (
        <div key={card.label} className="rounded border border-ink-200 bg-white p-5">
          <div className="flex items-start justify-between gap-2">
            <p className="text-[11px] font-bold uppercase tracking-wide text-ink-500">{card.label}</p>
            <Icon name={ICONS[card.label]} className="h-4 w-4 text-brand-600" />
          </div>
          <p className="mt-2 text-3xl font-extrabold tabular-nums tracking-tight text-ink-900">
            {card.value}
          </p>
        </div>
      ))}
    </div>
  );
}
