'use client';

import { useState } from 'react';
import type { Term } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { submitAttempt } from '@/lib/attempts-client';
import { scoreFlashcards } from '@/lib/scoring';

export default function FlashCards({ terms, courseId }: { terms: Term[]; courseId: string }) {
  const [index, setIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [known, setKnown] = useState<Set<string>>(new Set());
  const [startedAt, setStartedAt] = useState(() => Date.now());
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [summary, setSummary] = useState<{
    score: number;
    correct: number;
    total: number;
    passed?: boolean;
    saved: boolean;
  } | null>(null);

  if (terms.length === 0) {
    return (
      <div className="rounded border border-dashed border-line-strong bg-surface p-8 text-center text-muted">
        This course does not have any glossary terms yet.
      </div>
    );
  }

  const term = terms[index];

  const finish = async (nextKnown: Set<string>) => {
    const result = scoreFlashcards(nextKnown.size, terms.length);
    setSummary({ ...result, saved: false });
    setBusy(true);
    setError(null);

    try {
      const response = await submitAttempt({
        courseId,
        activity: 'flashcards',
        score: result.score,
        correct: result.correct,
        total: result.total,
        durationSeconds: Math.round((Date.now() - startedAt) / 1000),
      });
      setSummary((current) => (current ? { ...current, passed: response.passed, saved: true } : current));
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Could not save this attempt.');
    } finally {
      setBusy(false);
    }
  };

  const mark = async (isKnown: boolean) => {
    if (busy) return;
    const next = new Set(known);
    if (isKnown) next.add(term.id);
    else next.delete(term.id);

    setKnown(next);
    setFlipped(false);

    if (index + 1 < terms.length) {
      setIndex(index + 1);
      return;
    }

    await finish(next);
  };

  const restart = () => {
    setIndex(0);
    setFlipped(false);
    setKnown(new Set());
    setStartedAt(Date.now());
    setSummary(null);
    setError(null);
  };

  const retrySave = async () => {
    if (!summary) return;
    setBusy(true);
    setError(null);
    try {
      const response = await submitAttempt({
        courseId,
        activity: 'flashcards',
        score: summary.score,
        correct: summary.correct,
        total: summary.total,
        durationSeconds: Math.round((Date.now() - startedAt) / 1000),
      });
      setSummary({ ...summary, passed: response.passed, saved: true });
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Could not save this attempt.');
    } finally {
      setBusy(false);
    }
  };

  if (summary) {
    return (
      <div className="mx-auto max-w-xl rounded border border-line bg-surface p-8 text-center">
        <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-accent">Deck complete</p>
        <h2 className="mt-2 text-3xl font-extrabold tracking-tight text-body">
          You knew {summary.correct} of {summary.total}
        </h2>
        <p className="mt-2 text-lg font-bold text-body-soft">Score {summary.score}%</p>
        <p className="mt-2 text-sm text-muted">
          {summary.saved
            ? summary.passed
              ? 'Passed. Progress saved.'
              : 'Attempt saved. Review the deck and try again to reach the pass mark.'
            : 'Your result is ready but has not been saved yet.'}
        </p>
        {error && <p className="mt-3 text-sm font-medium text-rose-600 dark:text-rose-400">{error}</p>}
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Button onClick={restart} variant="secondary">
            Go again
          </Button>
          {!summary.saved && (
            <Button onClick={retrySave} disabled={busy}>
              {busy ? 'Saving…' : 'Retry save'}
            </Button>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-xl">
      <div className="mb-4 flex items-center justify-between text-sm text-muted">
        <span>
          Card {index + 1} of {terms.length}
        </span>
        <span>{known.size} marked known</span>
      </div>
      <Progress value={index} max={terms.length} label="Deck progress" className="mb-5" />

      <button
        type="button"
        onClick={() => setFlipped((value) => !value)}
        className="w-full rounded text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 focus-visible:ring-offset-4"
        aria-label={flipped ? 'Show term' : 'Show definition'}
        aria-pressed={flipped}
      >
        <div className="relative h-64 w-full [perspective:1200px]">
          <div
            className={`relative h-full w-full transition-transform duration-500 [transform-style:preserve-3d] ${
              flipped ? '[transform:rotateY(180deg)]' : ''
            }`}
          >
            <div className="absolute inset-0 flex flex-col items-center justify-center rounded bg-brand-700 p-8 text-center text-white [backface-visibility:hidden]">
              <span className="text-[11px] font-bold uppercase tracking-[0.18em] text-brand-200">
                Term
              </span>
              <span className="mt-3 text-2xl font-extrabold tracking-tight sm:text-3xl">
                {term.term}
              </span>
              <span className="mt-6 text-xs text-brand-200">Click to reveal the definition</span>
            </div>
            <div className="absolute inset-0 flex items-center justify-center rounded border border-line bg-surface p-8 text-center text-lg leading-relaxed text-body-soft [backface-visibility:hidden] [transform:rotateY(180deg)]">
              {term.definition}
            </div>
          </div>
        </div>
      </button>

      <div className="mt-6 flex justify-center gap-3">
        <Button variant="secondary" onClick={() => mark(false)} disabled={busy}>
          Still learning
        </Button>
        <Button onClick={() => mark(true)} disabled={busy}>
          Got it
        </Button>
      </div>
      {error && <p className="mt-4 text-center text-sm font-medium text-rose-600 dark:text-rose-400">{error}</p>}
    </div>
  );
}
