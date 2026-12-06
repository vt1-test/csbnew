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
    return <p className="rounded-xl border border-dashed border-slate-200 p-6 text-sm text-slate-500">{emptyMessage}</p>;
  }

  return (
    <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
      <table className="w-full min-w-[560px] text-sm">
        <thead className="bg-slate-50 text-left text-xs uppercase tracking-wide text-slate-500">
          <tr>
            {showLearner && <th className="p-3 font-semibold">Learner</th>}
            <th className="p-3 font-semibold">Course</th>
            <th className="p-3 font-semibold">Activity</th>
            <th className="p-3 font-semibold">Score</th>
            <th className="p-3 font-semibold">When</th>
          </tr>
        </thead>
        <tbody>
          {attempts.map((attempt) => (
            <tr key={attempt.id} className="border-t border-slate-100">
              {showLearner && (
                <td className="p-3 text-slate-700">{attempt.profiles?.full_name ?? '—'}</td>
              )}
              <td className="p-3 text-slate-700">{attempt.courses?.title ?? '—'}</td>
              <td className="p-3 text-slate-600">{activityLabel[attempt.activity]}</td>
              <td className="p-3">
                <Badge variant={attempt.passed ? 'success' : 'warning'}>{attempt.score}%</Badge>
              </td>
              <td className="p-3 text-slate-500">{formatDateTime(attempt.completed_at)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
