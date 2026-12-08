'use client';

import { useEffect, useMemo, useState } from 'react';
import type { Term } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { submitAttempt } from '@/lib/attempts-client';
import { scoreMatching } from '@/lib/scoring';
import { shuffle } from '@/lib/utils';

export default function Matching({
  terms,
  courseId,
  size = 8,
}: {
  terms: Term[];
  courseId: string;
  size?: number;
}) {
  const [mounted, setMounted] = useState(false);
  const subset = useMemo(() => (mounted ? shuffle(terms).slice(0, size) : []), [terms, size, mounted]);
  const definitions = useMemo(() => (mounted ? shuffle(subset) : []), [subset, mounted]);
  const [selectedTerm, setSelectedTerm] = useState<string | null>(null);
  const [pairs, setPairs] = useState<Record<string, string>>({});
  const [wrongFlash, setWrongFlash] = useState<string | null>(null);
  const [misses, setMisses] = useState(0);
  const [startedAt] = useState(() => Date.now());
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<{ score: number; passed?: boolean; saved: boolean } | null>(null);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (terms.length === 0) {
    return (
      <div className="rounded border border-dashed border-line-strong bg-surface p-8 text-center text-muted">
        This course does not have any glossary terms yet.
      </div>
    );
  }

  if (!mounted) {
    return (
      <div className="rounded border border-line bg-surface p-8 text-center text-sm text-muted">
        Preparing pairs…
      </div>
    );
  }

  const matched = Object.keys(pairs).length;

  const finish = async (finalMisses: number) => {
    const score = scoreMatching(subset.length, finalMisses);
    setResult({ score: score.score, saved: false });
    setBusy(true);
    setError(null);

    try {
      const response = await submitAttempt({
        courseId,
        activity: 'matching',
        score: score.score,
        correct: subset.length,
        total: subset.length,
        durationSeconds: Math.round((Date.now() - startedAt) / 1000),
        detail: { misses: finalMisses },
      });
      setResult({ score: score.score, passed: response.passed, saved: true });
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Could not save this attempt.');
    } finally {
      setBusy(false);
    }
  };

  const pickDefinition = async (definitionId: string) => {
    if (!selectedTerm || busy) return;

    if (selectedTerm === definitionId) {
      const next = { ...pairs, [selectedTerm]: definitionId };
      setPairs(next);
      setSelectedTerm(null);

      if (Object.keys(next).length === subset.length) {
        await finish(misses);
      }
      return;
    }

    const nextMisses = misses + 1;
    setMisses(nextMisses);
    setWrongFlash(definitionId);
    window.setTimeout(() => setWrongFlash(null), 550);
  };

  if (result) {
    return (
      <div className="mx-auto max-w-xl rounded border border-line bg-surface p-8 text-center">
        <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-accent">Round complete</p>
        <h2 className="mt-2 text-4xl font-extrabold tabular-nums tracking-tight text-body">
          {result.score}%
        </h2>
        <p className="mt-2 text-muted">
          {misses} {misses === 1 ? 'miss' : 'misses'} · {subset.length} pairs matched
        </p>
        <p className="mt-2 text-sm font-medium text-body-soft">
          {result.saved
            ? result.passed
              ? 'Passed. Progress saved.'
              : 'Attempt saved. Try again to improve your score.'
            : 'Your result has not been saved yet.'}
        </p>
        {error && <p className="mt-3 text-sm font-medium text-rose-600 dark:text-rose-400">{error}</p>}
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Button onClick={() => window.location.reload()} variant="secondary">
            New round
          </Button>
          {!result.saved && (
            <Button onClick={() => finish(misses)} disabled={busy}>
              {busy ? 'Saving…' : 'Retry save'}
            </Button>
          )}
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3 text-sm text-muted">
        <span>
          Match each term to its definition. {matched} of {subset.length} matched.
        </span>
        <span className="font-bold text-rose-600 dark:text-rose-400">{misses} misses</span>
      </div>
      <Progress value={matched} max={subset.length} className="mb-6" />

      <div className="grid gap-4 md:grid-cols-2">
        <div className="space-y-2" aria-label="Terms">
          {subset.map((term) => {
            const isMatched = Boolean(pairs[term.id]);
            const isSelected = selectedTerm === term.id;
            return (
              <button
                key={term.id}
                type="button"
                disabled={isMatched || busy}
                onClick={() => setSelectedTerm(term.id)}
                className={`w-full rounded border-2 p-3.5 text-left text-sm font-bold transition ${
                  isMatched
                    ? 'border-emerald-400 bg-emerald-50 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300'
                    : isSelected
                      ? 'border-brand-500 bg-accent-soft text-accent-strong'
                      : 'border-line bg-surface text-body-soft hover:border-accent-line'
                }`}
              >
                {term.term}
              </button>
            );
          })}
        </div>

        <div className="space-y-2" aria-label="Definitions">
          {definitions.map((definition) => {
            const isMatched = Object.values(pairs).includes(definition.id);
            return (
              <button
                key={definition.id}
                type="button"
                disabled={isMatched || !selectedTerm || busy}
                onClick={() => pickDefinition(definition.id)}
                className={`w-full rounded border-2 p-3.5 text-left text-sm leading-relaxed transition ${
                  isMatched
                    ? 'border-emerald-400 bg-emerald-50 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300'
                    : wrongFlash === definition.id
                      ? 'border-rose-500 bg-rose-50 dark:bg-rose-950 text-rose-900 dark:text-rose-200'
                      : 'border-line bg-surface text-body-soft hover:border-accent-line'
                }`}
              >
                {definition.definition}
              </button>
            );
          })}
        </div>
      </div>

      {error && <p className="mt-4 text-center text-sm font-medium text-rose-600 dark:text-rose-400">{error}</p>}
    </div>
  );
}
