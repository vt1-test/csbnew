import type { AdminStats } from '@/lib/types';

export function StatsCards({ stats }: { stats: AdminStats | null }) {
  const cards = [
    { label: 'Learners', value: stats?.users ?? 0 },
    { label: 'Published courses', value: stats?.courses ?? 0 },
    { label: 'Attempts (7 days)', value: stats?.attempts_7d ?? 0 },
    { label: 'Certificates', value: stats?.certificates ?? 0 },
    { label: 'Average score', value: `${stats?.avg_score ?? 0}%` },
  ];

  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
      {cards.map((card) => (
        <div key={card.label} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">{card.label}</p>
          <p className="mt-2 text-3xl font-bold tracking-tight text-slate-900">{card.value}</p>
        </div>
      ))}
    </div>
  );
}
