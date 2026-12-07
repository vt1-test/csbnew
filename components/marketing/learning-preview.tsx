import { Progress } from '@/components/ui/progress';
import { ProgressRing } from '@/components/dashboard/progress-ring';
import { Icon } from '@/components/ui/icons';

const ROWS = [
  ['Flash cards', 'Passed', '100%'],
  ['Quiz', 'Passed', '90%'],
  ['Matching', 'Passed', '80%'],
  ['Crossword', 'Next up', '—'],
] as const;

export function LearningPreview({ courseTitle }: { courseTitle: string }) {
  return (
    <div className="relative mx-auto w-full max-w-md lg:max-w-none">
      <div
        aria-hidden="true"
        className="absolute -left-4 top-6 h-full w-full rounded border border-ink-200 bg-brand-50"
      />
      <div className="relative overflow-hidden rounded border border-ink-200 bg-white shadow-soft">
        <div className="flex items-center justify-between border-b border-ink-200 bg-ink-900 px-5 py-3">
          <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-white/70">
            Course preview
          </span>
          <span className="rounded bg-deal px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-[#3d3c0a]">
            Certificate included
          </span>
        </div>

        <div className="p-5 sm:p-6">
          <p className="text-xs font-bold uppercase tracking-widest text-brand-700">In progress</p>
          <h2 className="mt-1 text-xl font-extrabold tracking-tight text-ink-900">{courseTitle}</h2>
          <p className="mt-1 text-xs text-ink-500">6 practice activities · Self-paced</p>

          <div className="mt-5 flex items-center gap-4">
            <ProgressRing value={75} />
            <div className="min-w-0 flex-1">
              <p className="text-sm font-bold text-ink-900">3 of 4 core activities passed</p>
              <Progress value={75} className="mt-2" label="Certificate progress" />
            </div>
          </div>

          <ul className="mt-5 divide-y divide-ink-100 border-y border-ink-100">
            {ROWS.map(([label, status, score], index) => (
              <li key={label} className="flex items-center gap-3 py-2.5">
                <span
                  className={
                    status === 'Next up'
                      ? 'flex h-6 w-6 items-center justify-center rounded-full border border-ink-300 text-[10px] font-bold text-ink-500'
                      : 'flex h-6 w-6 items-center justify-center rounded-full bg-brand-600 text-white'
                  }
                >
                  {status === 'Next up' ? index + 1 : <Icon name="check" className="h-3.5 w-3.5" />}
                </span>
                <span className="flex-1 text-sm font-medium text-ink-900">{label}</span>
                <span
                  className={
                    status === 'Next up'
                      ? 'text-xs font-semibold text-brand-700'
                      : 'text-xs tabular-nums text-ink-500'
                  }
                >
                  {score}
                </span>
              </li>
            ))}
          </ul>

          <div className="mt-4 flex items-center justify-between gap-3">
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-ink-500">
              <Icon name="clock" className="h-4 w-4" />
              About 25 minutes
            </span>
            <span className="rounded bg-brand-600 px-4 py-2 text-xs font-bold text-white">
              Continue learning
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
