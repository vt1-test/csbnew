'use client';

import { useEffect, useMemo, useState } from 'react';
import type { Term } from '@/lib/types';
import { generateQuiz } from '@/lib/quiz/generator';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { submitAttempt } from '@/lib/attempts-client';
import { scoreQuiz } from '@/lib/scoring';

export default function Quiz({ terms, courseId, count = 10 }: { terms: Term[]; courseId: string; count?: number }) {
  const [mounted, setMounted] = useState(false);
  const questions = useMemo(
    () => (mounted && terms.length >= 4 ? generateQuiz(terms, count) : []),
    [terms, count, mounted],
  );
  const [index, setIndex] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [answers, setAnswers] = useState<boolean[]>([]);
  const [startedAt] = useState(() => Date.now());
  const [finished, setFinished] = useState<{
    answers: boolean[];
    score: number;
    passed?: boolean;
    saved: boolean;
  } | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (terms.length < 4) {
    return (
      <div className="rounded border border-dashed border-line-strong bg-surface p-8 text-center text-muted">
        A quiz needs at least four glossary terms.
      </div>
    );
  }

  const question = questions[index];

  const save = async (all: boolean[], score: number) => {
    setBusy(true);
    setError(null);
    try {
      const response = await submitAttempt({
        courseId,
        activity: 'quiz',
        score,
        correct: all.filter(Boolean).length,
        total: all.length,
        durationSeconds: Math.round((Date.now() - startedAt) / 1000),
        detail: { answers: all },
      });
      setFinished({ answers: all, score, passed: response.passed, saved: true });
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Could not save this attempt.');
    } finally {
      setBusy(false);
    }
  };

  const next = async () => {
    if (picked === null) return;
    const correct = picked === question.answerIndex;
    const all = [...answers, correct];
    setAnswers(all);
    setPicked(null);

    if (index + 1 < questions.length) {
      setIndex(index + 1);
      return;
    }

    const result = scoreQuiz(all.filter(Boolean).length, all.length);
    setFinished({ answers: all, score: result.score, saved: false });
    await save(all, result.score);
  };

  const retrySave = async () => {
    if (!finished) return;
    await save(finished.answers, finished.score);
  };

  if (finished) {
    const correct = finished.answers.filter(Boolean).length;
    return (
      <div className="mx-auto max-w-2xl rounded border border-line bg-surface p-8 text-center">
        <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-accent">Quiz complete</p>
        <h2 className="mt-2 text-4xl font-extrabold tabular-nums tracking-tight text-body">
          {finished.score}%
        </h2>
        <p className="mt-2 text-muted">
          {correct} of {finished.answers.length} correct
        </p>
        <p className="mt-2 text-sm font-medium text-body-soft">
          {finished.saved
            ? finished.passed
              ? 'Passed. Progress saved.'
              : 'Attempt saved. Review the glossary and try a new set.'
            : 'Your result has not been saved yet.'}
        </p>
        {error && <p className="mt-3 text-sm font-medium text-rose-600 dark:text-rose-400">{error}</p>}
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Button onClick={() => window.location.reload()} variant="secondary">
            Try a new set
          </Button>
          {!finished.saved && (
            <Button onClick={retrySave} disabled={busy}>
              {busy ? 'Saving…' : 'Retry save'}
            </Button>
          )}
        </div>
      </div>
    );
  }

  if (!mounted) {
    return (
      <div className="mx-auto max-w-2xl rounded border border-line bg-surface p-8 text-center text-sm text-muted">
        Preparing questions…
      </div>
    );
  }

  if (!question) return null;

  return (
    <div className="mx-auto max-w-2xl">
      <Progress value={index} max={questions.length} label={`Question ${index + 1} of ${questions.length}`} className="mb-6" />
      <div className="rounded border border-line bg-surface p-6 sm:p-8">
        <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-accent">
          {question.mode === 'term-to-def' ? 'Term to definition' : 'Definition to term'}
        </p>
        <h2 className="mt-3 text-xl font-bold leading-relaxed text-body">{question.prompt}</h2>

        <div className="mt-6 space-y-2">
          {question.options.map((option, optionIndex) => {
            const selected = picked === optionIndex;
            const isAnswer = picked !== null && optionIndex === question.answerIndex;
            const isWrongPick = selected && picked !== question.answerIndex;
            return (
              <button
                key={option}
                type="button"
                disabled={picked !== null}
                onClick={() => setPicked(optionIndex)}
                className={`w-full rounded border-2 p-4 text-left text-sm leading-relaxed transition ${
                  isAnswer
                    ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950 text-emerald-900 dark:text-emerald-200'
                    : isWrongPick
                      ? 'border-rose-500 bg-rose-50 dark:bg-rose-950 text-rose-900 dark:text-rose-200'
                      : selected
                        ? 'border-brand-500 bg-accent-soft'
                        : 'border-line bg-surface hover:border-accent-line hover:bg-canvas'
                }`}
              >
                {option}
              </button>
            );
          })}
        </div>

        <div className="mt-6 flex items-center justify-between gap-3">
          <p className="text-sm text-muted" aria-live="polite">
            {picked === null
              ? 'Choose one answer.'
              : picked === question.answerIndex
                ? 'Correct.'
                : 'Not quite. The correct answer is highlighted.'}
          </p>
          <Button onClick={next} disabled={picked === null || busy}>
            {index + 1 < questions.length ? 'Next question' : busy ? 'Saving…' : 'Finish quiz'}
          </Button>
        </div>
      </div>
      {error && <p className="mt-4 text-center text-sm font-medium text-rose-600 dark:text-rose-400">{error}</p>}
    </div>
  );
}
