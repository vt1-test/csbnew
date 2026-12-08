'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { CrosswordLayout, Direction, Placement } from '@/lib/crossword/types';
import { scoreCrossword } from '@/lib/crossword/validate';
import { Button } from '@/components/ui/button';
import { submitAttempt } from '@/lib/attempts-client';
import { cn } from '@/lib/utils';

interface Props {
  layout: CrosswordLayout;
  courseId: string;
  onComplete?: (score: number) => void;
}

export default function Crossword({ layout, courseId, onComplete }: Props) {
  const [cells, setCells] = useState<Record<string, string>>({});
  const [active, setActive] = useState<{ r: number; c: number } | null>(null);
  const [direction, setDirection] = useState<Direction>('across');
  const [checked, setChecked] = useState<{ wrong: Set<string> } | null>(null);
  const [startedAt, setStartedAt] = useState(() => Date.now());
  const [submitted, setSubmitted] = useState<null | { score: number; passed: boolean }>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const inputs = useRef<Record<string, HTMLInputElement | null>>({});

  const numberAt = useMemo(() => {
    const map = new Map<string, number>();
    layout.placements.forEach((placement) => map.set(`${placement.row},${placement.col}`, placement.number));
    return map;
  }, [layout]);

  const activeWord = useMemo<Placement | null>(() => {
    if (!active) return null;
    return (
      layout.placements.find(
        (placement) =>
          placement.direction === direction &&
          (placement.direction === 'across'
            ? placement.row === active.r &&
              active.c >= placement.col &&
              active.c < placement.col + placement.length
            : placement.col === active.c &&
              active.r >= placement.row &&
              active.r < placement.row + placement.length),
      ) ??
      layout.placements.find((placement) =>
        placement.direction === 'across'
          ? placement.row === active.r &&
            active.c >= placement.col &&
            active.c < placement.col + placement.length
          : placement.col === active.c &&
            active.r >= placement.row &&
            active.r < placement.row + placement.length,
      ) ??
      null
    );
  }, [active, direction, layout]);

  const inActiveWord = (r: number, c: number) => {
    if (!activeWord) return false;
    return activeWord.direction === 'across'
      ? r === activeWord.row && c >= activeWord.col && c < activeWord.col + activeWord.length
      : c === activeWord.col && r >= activeWord.row && r < activeWord.row + activeWord.length;
  };

  const focusCell = useCallback(
    (r: number, c: number) => {
      if (layout.grid[r]?.[c]) {
        setActive({ r, c });
        inputs.current[`${r},${c}`]?.focus();
      }
    },
    [layout],
  );

  const move = (r: number, c: number, moveDirection: Direction, step: 1 | -1) => {
    const nextR = r + (moveDirection === 'down' ? step : 0);
    const nextC = c + (moveDirection === 'across' ? step : 0);
    if (layout.grid[nextR]?.[nextC]) focusCell(nextR, nextC);
  };

  const enterLetter = (r: number, c: number, rawValue: string) => {
    const letter = rawValue.slice(-1).toUpperCase();
    if (!/^[A-Z0-9]$/.test(letter)) return;
    setCells((current) => ({ ...current, [`${r},${c}`]: letter }));
    setChecked(null);
    move(r, c, direction, 1);
  };

  const onKeyDown = (event: React.KeyboardEvent<HTMLInputElement>, r: number, c: number) => {
    const key = event.key;

    if (key === 'ArrowRight') {
      setDirection('across');
      move(r, c, 'across', 1);
      event.preventDefault();
    } else if (key === 'ArrowLeft') {
      setDirection('across');
      move(r, c, 'across', -1);
      event.preventDefault();
    } else if (key === 'ArrowDown') {
      setDirection('down');
      move(r, c, 'down', 1);
      event.preventDefault();
    } else if (key === 'ArrowUp') {
      setDirection('down');
      move(r, c, 'down', -1);
      event.preventDefault();
    } else if (key === 'Backspace') {
      event.preventDefault();
      if (cells[`${r},${c}`]) {
        setCells((current) => ({ ...current, [`${r},${c}`]: '' }));
        setChecked(null);
      } else {
        move(r, c, direction, -1);
      }
    } else if (key === 'Tab') {
      event.preventDefault();
      const list = layout.placements;
      const index = activeWord
        ? list.findIndex(
            (placement) =>
              placement.termId === activeWord.termId && placement.direction === activeWord.direction,
          )
        : -1;
      const next = list[(index + (event.shiftKey ? -1 : 1) + list.length) % list.length];
      if (next) {
        setDirection(next.direction);
        focusCell(next.row, next.col);
      }
    } else if (/^[a-zA-Z0-9]$/.test(key)) {
      event.preventDefault();
      enterLetter(r, c, key);
    }
  };

  const check = () => {
    const result = scoreCrossword(layout, cells);
    setChecked({ wrong: new Set(result.wrongCells) });
    return result;
  };

  const finish = async () => {
    if (busy || submitted) return;
    const result = check();
    setBusy(true);
    setError(null);

    try {
      const response = await submitAttempt({
        courseId,
        activity: 'crossword',
        score: result.score,
        correct: result.correct,
        total: result.total,
        durationSeconds: Math.round((Date.now() - startedAt) / 1000),
        detail: { wordsSolved: result.wordsSolved, wordsTotal: result.wordsTotal },
      });
      setSubmitted({ score: result.score, passed: response.passed });
      onComplete?.(result.score);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'Could not save this attempt.');
    } finally {
      setBusy(false);
    }
  };

  const reveal = () => {
    const all: Record<string, string> = {};
    layout.grid.forEach((row, r) =>
      row.forEach((letter, c) => {
        if (letter) all[`${r},${c}`] = letter;
      }),
    );
    setCells(all);
    setChecked(null);
  };

  const reset = () => {
    setCells({});
    setChecked(null);
    setSubmitted(null);
    setError(null);
    setStartedAt(Date.now());
  };

  useEffect(() => {
    const first = layout.placements[0];
    if (first) {
      setDirection(first.direction);
      setActive({ r: first.row, c: first.col });
    }
  }, [layout]);

  if (layout.placements.length === 0) {
    return (
      <div className="rounded border border-dashed border-line-strong bg-surface p-8 text-center text-muted">
        This course does not have any crossword-eligible terms yet.
      </div>
    );
  }

  const across = layout.placements
    .filter((placement) => placement.direction === 'across')
    .sort((a, b) => a.number - b.number);
  const down = layout.placements
    .filter((placement) => placement.direction === 'down')
    .sort((a, b) => a.number - b.number);

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
      <div>
        <div className="mb-3 flex flex-wrap items-center gap-2 text-sm text-muted">
          <span className="rounded-full bg-accent-soft px-3 py-1 font-bold text-accent">
            {layout.placements.length} words
          </span>
          <span>Letters only. Use Tab to jump between clues.</span>
        </div>

        <div
          className="inline-grid select-none rounded border border-line-strong bg-ink-800 p-[2px]"
          style={{
            gridTemplateColumns: `repeat(${layout.cols}, minmax(0, 1fr))`,
            gap: 2,
            width: 'min(100%, 680px)',
          }}
          role="grid"
          aria-label="Crossword puzzle"
        >
          {layout.grid.map((row, r) =>
            row.map((solution, c) => {
              const key = `${r},${c}`;
              if (!solution) {
                return <div key={key} className="aspect-square bg-ink-800" aria-hidden="true" />;
              }

              const isActive = active?.r === r && active?.c === c;
              const highlighted = inActiveWord(r, c);
              const wrong = checked?.wrong.has(key) ?? false;
              const right = Boolean(checked && !wrong && cells[key]);

              return (
                <div
                  key={key}
                  className={cn(
                    'relative aspect-square',
                    isActive ? 'bg-amber-200 dark:bg-amber-500/25' : highlighted ? 'bg-accent-highlight' : 'bg-surface',
                    wrong && 'bg-rose-100 dark:bg-rose-900/60',
                    right && 'bg-emerald-100 dark:bg-emerald-900',
                  )}
                >
                  {numberAt.has(key) && (
                    <span className="absolute left-[2px] top-0 text-[9px] font-semibold leading-none text-muted">
                      {numberAt.get(key)}
                    </span>
                  )}
                  <input
                    ref={(element) => {
                      inputs.current[key] = element;
                    }}
                    value={cells[key] ?? ''}
                    onChange={(event) => enterLetter(r, c, event.target.value)}
                    onKeyDown={(event) => onKeyDown(event, r, c)}
                    onFocus={() => setActive({ r, c })}
                    onClick={() => {
                      if (isActive) setDirection((current) => (current === 'across' ? 'down' : 'across'));
                    }}
                    maxLength={1}
                    inputMode="text"
                    autoComplete="off"
                    autoCapitalize="characters"
                    autoCorrect="off"
                    spellCheck={false}
                    aria-label={`Row ${r + 1} column ${c + 1}`}
                    aria-invalid={wrong || undefined}
                    className="h-full w-full bg-transparent text-center text-sm font-bold uppercase text-body outline-none sm:text-base"
                  />
                </div>
              );
            }),
          )}
        </div>

        <div className="mt-4 flex flex-wrap gap-2">
          <Button onClick={check} variant="secondary" disabled={busy}>
            Check answers
          </Button>
          <Button onClick={reset} variant="ghost" disabled={busy}>
            Clear
          </Button>
          <Button onClick={reveal} variant="ghost" disabled={busy}>
            Reveal
          </Button>
          <Button onClick={finish} disabled={busy || Boolean(submitted)}>
            {busy ? 'Saving…' : 'Submit'}
          </Button>
        </div>

        {error && <p className="mt-3 text-sm font-medium text-rose-600 dark:text-rose-400">{error}</p>}

        {submitted && (
          <div
            className={`mt-4 rounded p-4 text-sm ${
              submitted.passed ? 'bg-emerald-50 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300' : 'bg-amber-50 dark:bg-amber-950 text-amber-800 dark:text-amber-200'
            }`}
            role="status"
          >
            <p className="font-bold">Score {submitted.score}%</p>
            <p className="mt-1">
              {submitted.passed
                ? 'Passed. Progress saved.'
                : 'Not yet passed. Review the glossary and try again.'}
            </p>
            <Button className="mt-3" size="sm" variant="secondary" onClick={reset}>
              Try again
            </Button>
          </div>
        )}
      </div>

      <aside className="space-y-5 text-sm">
        <ClueList
          title="Across"
          items={across}
          active={activeWord}
          onPick={(placement) => {
            setDirection('across');
            focusCell(placement.row, placement.col);
          }}
        />
        <ClueList
          title="Down"
          items={down}
          active={activeWord}
          onPick={(placement) => {
            setDirection('down');
            focusCell(placement.row, placement.col);
          }}
        />
      </aside>
    </div>
  );
}

function ClueList({
  title,
  items,
  active,
  onPick,
}: {
  title: string;
  items: Placement[];
  active: Placement | null;
  onPick: (placement: Placement) => void;
}) {
  return (
    <div>
      <h3 className="mb-2 text-[11px] font-bold uppercase tracking-[0.14em] text-muted">{title}</h3>
      <ol className="space-y-1">
        {items.map((placement) => {
          const isActive =
            active?.termId === placement.termId && active?.direction === placement.direction;
          return (
            <li key={`${placement.direction}-${placement.number}`}>
              <button
                type="button"
                onClick={() => onPick(placement)}
                className={`w-full rounded px-2 py-1 text-left transition hover:bg-subtle ${
                  isActive ? 'bg-accent-soft text-accent-strong' : 'text-body-soft'
                }`}
              >
                <span className="font-bold">{placement.number}.</span> {placement.clue}{' '}
                <span className="text-faint">({placement.length})</span>
              </button>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
