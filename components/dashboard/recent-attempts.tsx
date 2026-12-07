import { Badge } from '@/components/ui/badge';
import type { ActivityType } from '@/lib/types';
import { formatDateTime } from '@/lib/utils';

export interface RecentAttemptRow {
  id: string;
  activity: ActivityType;
  score: number;
  passed?: boolean;
  completed_at: string;
  courses?: { title: string } | null;
  profiles?: { full_name: string | null } | null;
}

const activityLabel: Record<ActivityType, string> = {
  glossary: 'Glossary',
  flashcards: 'Flash cards',
  quiz: 'Quiz',
  matching: 'Matching',
  crossword: 'Crossword',
  adventure: 'Adventure',
};

export function RecentAttempts({
  attempts,
  showLearner = false,
  emptyMessage = 'No attempts yet.',
}: {
  attempts: RecentAttemptRow[];
  showLearner?: boolean;
  emptyMessage?: string;
}) {
  if (attempts.length === 0) {
    return <p className="rounded border border-dashed border-ink-200 p-6 text-sm text-ink-500">{emptyMessage}</p>;
  }

  return (
    <div className="overflow-x-auto rounded border border-ink-200 bg-white">
      <table className="w-full min-w-[560px] text-sm">
        <thead className="border-b border-ink-200 bg-ink-50 text-left text-[11px] uppercase tracking-wide text-ink-500">
          <tr>
            {showLearner && <th className="px-4 py-3 font-bold">Learner</th>}
            <th className="px-4 py-3 font-bold">Course</th>
            <th className="px-4 py-3 font-bold">Activity</th>
            <th className="px-4 py-3 font-bold">Score</th>
            <th className="px-4 py-3 font-bold">When</th>
          </tr>
        </thead>
        <tbody>
          {attempts.map((attempt) => (
            <tr key={attempt.id} className="border-t border-ink-100 first:border-t-0 hover:bg-ink-50/60">
              {showLearner && (
                <td className="px-4 py-3 text-ink-700">{attempt.profiles?.full_name ?? '—'}</td>
              )}
              <td className="px-4 py-3 font-semibold text-ink-900">{attempt.courses?.title ?? '—'}</td>
              <td className="px-4 py-3 text-ink-600">{activityLabel[attempt.activity]}</td>
              <td className="px-4 py-3">
                <Badge variant={attempt.passed ? 'success' : 'warning'}>{attempt.score}%</Badge>
              </td>
              <td className="whitespace-nowrap px-4 py-3 text-ink-500">{formatDateTime(attempt.completed_at)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
