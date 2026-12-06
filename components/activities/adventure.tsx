'use client';

import { useMemo, useState } from 'react';
import type { Term } from '@/lib/types';
import { generateQuiz } from '@/lib/quiz/generator';
import { Button } from '@/components/ui/button';
import { submitAttempt } from '@/lib/attempts-client';
import { percentage } from '@/lib/scoring';

const ENEMIES = ['Jargon Golem', 'Noise Wraith', 'Deadline Drake', 'Plagiarism Phantom', 'Typo Troll'];

export default function Adventure({ terms, courseId }: { terms: Term[]; courseId: string }) {
  const questions = useMemo(
    () => (terms.length >= 4 ? generateQuiz(terms, 15) : []),
    [terms],
  );
  const [index, setIndex] = useState(0);
  const [hp, setHp] = useState(3);
  const [enemyHp, setEnemyHp] = useState(3);
  const [stage, setStage] = useState(0);
  const [defeated, setDefeated] = useState(0);
  const [flash, setFlash] = useState<'hit' | 'miss' | null>(null);
  const [startedAt] = useState(() => Date.now());
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [over, setOver] = useState<{
    won: boolean;
    score: number;
    saved: boolean;
    passed?: boolean;
  } | null>(null);

  if (terms.length < 4) {
    return (
      <div className="rounded-xl border border-dashed border-slate-300 bg-white p-8 text-center text-slate-600">
        The adventure needs at least four glossary terms.
      </div>
    );
  }

  const question = questions[index];

  const answer = async (optionIndex: number) => {
    if (!question || busy || over) return;

    const correct = optionIndex === question.answerIndex;
    setFlash(correct ? 'hit' : 'miss');
    window.setTimeout(() => setFlash(null), 400);

    let nextEnemyHp = enemyHp;
    let nextHp = hp;
    let nextDefeated = defeated;
    let nextStage = stage;

    if (correct) {
      nextEnemyHp -= 1;
      if (nextEnemyHp === 0) {
        nextDefeated += 1;
        nextStage += 1;
        nextEnemyHp = 3;
      }
    } else {
      nextHp -= 1;
    }

    setEnemyHp(nextEnemyHp);
    setHp(nextHp);
    setDefeated(nextDefeated);
    setStage(nextStage);

    const finished =
      nextHp <= 0 || nextStage >= ENEMIES.length || index + 1 >= questions.length;

    if (!finished) {
      setIndex(index + 1);
      return;
    }

    const score = percentage(nextDefeated, ENEMIES.length);
    setOver({ won: nextStage >= ENEMIES.length, score, saved: false });
    setBusy(true);
    setError(null);

    try {
      const response = await submitAttempt({
        courseId,
        activity: 'adventure',
        score,
        correct: nextDefeated,
        total: ENEMIES.length,
        durationSeconds: Math.round((Date.now() - startedAt) / 1000),
      });
      setOver({ won: nextStage >= ENEMIES.length, score, saved: true, passed: response.passed });
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Could not save this attempt.');
    } finally {
      setBusy(false);
    }
  };

  if (over) {
    return (
      <div className="mx-auto max-w-xl rounded-2xl bg-slate-900 p-8 text-center text-white shadow-xl">
        <p className="text-sm font-semibold uppercase tracking-widest text-amber-400">Quest complete</p>
        <h2 className="mt-2 text-3xl font-bold">{over.won ? 'Victory!' : 'Defeated'}</h2>
        <p className="mt-3 text-slate-300">
          {defeated} of {ENEMIES.length} enemies beaten · {over.score}%
        </p>
        <p className="mt-2 text-sm text-slate-400">
          {over.saved
            ? over.passed
              ? 'Attempt saved and passed. Adventure is a bonus activity.'
              : 'Attempt saved. Adventure is a bonus activity, so it does not block your certificate.'
            : 'Your result has not been saved yet.'}
        </p>
        {error && <p className="mt-3 text-sm font-medium text-rose-300">{error}</p>}
        <Button className="mt-6" onClick={() => window.location.reload()} variant="secondary">
          Play again
        </Button>
      </div>
    );
  }

  if (!question) return null;

  return (
    <div
      className={`mx-auto max-w-3xl rounded-2xl bg-slate-900 p-6 text-white shadow-xl transition ${
        flash === 'hit' ? 'ring-4 ring-emerald-400' : flash === 'miss' ? 'ring-4 ring-rose-500' : ''
      }`}
    >
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2 text-sm">
        <span aria-label={`Player health ${hp} of 3`}>
          You: {'❤️'.repeat(Math.max(0, hp))}
          {'🖤'.repeat(Math.max(0, 3 - hp))}
        </span>
        <span className="font-semibold text-amber-300">
          {ENEMIES[stage] ?? ENEMIES[ENEMIES.length - 1]}
        </span>
        <span aria-label={`Enemy health ${enemyHp} of 3`}>
          Enemy: {'🟥'.repeat(Math.max(0, enemyHp))}
          {'⬛'.repeat(Math.max(0, 3 - enemyHp))}
        </span>
      </div>

      <div className="mb-5 h-1.5 overflow-hidden rounded-full bg-slate-800">
        <div
          className="h-full rounded-full bg-amber-400 transition-all"
          style={{ width: `${(stage / ENEMIES.length) * 100}%` }}
        />
      </div>

      <p className="text-xs font-semibold uppercase tracking-widest text-slate-400">
        Enemy {Math.min(stage + 1, ENEMIES.length)} of {ENEMIES.length} · Question {index + 1} of{' '}
        {questions.length}
      </p>
      <h2 className="mt-2 text-lg font-semibold leading-relaxed">{question.prompt}</h2>

      <div className="mt-5 grid gap-2 sm:grid-cols-2">
        {question.options.map((option, optionIndex) => (
          <button
            key={option}
            type="button"
            onClick={() => answer(optionIndex)}
            disabled={busy}
            className="rounded-xl bg-slate-800 p-3.5 text-left text-sm leading-relaxed transition hover:bg-indigo-700 disabled:opacity-60"
          >
            {option}
          </button>
        ))}
      </div>

      {error && <p className="mt-4 text-sm font-medium text-rose-300">{error}</p>}
    </div>
  );
}
