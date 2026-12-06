import { describe, expect, it } from 'vitest';
import { generateCrossword } from '@/lib/crossword/generator';
import { scoreCrossword } from '@/lib/crossword/validate';

const words = [
  'FEEDBACK',
  'REMOTECOMMUNICATION',
  'INDIRECTFEEDBACK',
  'DIRECTFEEDBACK',
  'MEETINGMINUTES',
  'ACCESSIBILITY',
  'DEMOGRAPHICS',
  'MOTIVATIONAL',
  'ATTRIBUTION',
  'AGENDA',
  'DESTRUCTIVECRITICISM',
  'RULEOFTHIRDS',
  'PERSUASIVE',
].map((answer, index) => ({ termId: `t${index}`, answer, clue: `Clue ${index}` }));

describe('generateCrossword', () => {
  it('places all 13 reference terms on a 21x21 grid', () => {
    const layout = generateCrossword(words, { seed: 42, size: 21 });
    expect(layout.placements).toHaveLength(13);
    expect(layout.rows).toBeLessThanOrEqual(21);
    expect(layout.cols).toBeLessThanOrEqual(21);
  });

  it('is deterministic for the same seed', () => {
    const a = generateCrossword(words, { seed: 7 });
    const b = generateCrossword(words, { seed: 7 });
    expect(a.grid).toEqual(b.grid);
    expect(a.placements).toEqual(b.placements);
  });

  it('never overwrites a letter with a different one', () => {
    const layout = generateCrossword(words, { seed: 99 });
    for (const placement of layout.placements) {
      for (let i = 0; i < placement.length; i += 1) {
        const r = placement.row + (placement.direction === 'down' ? i : 0);
        const c = placement.col + (placement.direction === 'across' ? i : 0);
        expect(layout.grid[r][c]).toBe(placement.answer[i]);
      }
    }
  });

  it('places every word after the first across at least one other word', () => {
    const layout = generateCrossword(words, { seed: 42 });
    const counts = new Map<string, number>();

    for (const placement of layout.placements) {
      for (let i = 0; i < placement.length; i += 1) {
        const key = `${placement.row + (placement.direction === 'down' ? i : 0)},${
          placement.col + (placement.direction === 'across' ? i : 0)
        }`;
        counts.set(key, (counts.get(key) ?? 0) + 1);
      }
    }

    for (const placement of layout.placements.slice(1)) {
      let crossings = 0;
      for (let i = 0; i < placement.length; i += 1) {
        const key = `${placement.row + (placement.direction === 'down' ? i : 0)},${
          placement.col + (placement.direction === 'across' ? i : 0)
        }`;
        if ((counts.get(key) ?? 0) > 1) crossings += 1;
      }
      expect(crossings).toBeGreaterThan(0);
    }
  });

  it('numbers start cells in row-major order with no gaps', () => {
    const layout = generateCrossword(words, { seed: 42 });
    const numbers = [...new Set(layout.placements.map((placement) => placement.number))].sort(
      (a, b) => a - b,
    );
    numbers.forEach((number, index) => expect(number).toBe(index + 1));
  });

  it('scores a fully revealed grid at 100 and an empty grid at 0', () => {
    const layout = generateCrossword(words, { seed: 42 });
    const full: Record<string, string> = {};
    layout.grid.forEach((row, r) =>
      row.forEach((letter, c) => {
        if (letter) full[`${r},${c}`] = letter;
      }),
    );
    expect(scoreCrossword(layout, full).score).toBe(100);
    expect(scoreCrossword(layout, full).wordsSolved).toBe(13);
    expect(scoreCrossword(layout, {}).score).toBe(0);
  });

  it('handles an empty word list safely', () => {
    const layout = generateCrossword([], { seed: 1 });
    expect(layout).toEqual({ rows: 0, cols: 0, grid: [], placements: [], seed: 1 });
  });

  it('skips duplicate answers and words that are too long', () => {
    const layout = generateCrossword(
      [
        { termId: 'a', answer: 'ALPHA', clue: 'A' },
        { termId: 'b', answer: 'ALPHA', clue: 'B' },
        { termId: 'c', answer: 'TOOLONGWORD', clue: 'C' },
      ],
      { seed: 2, size: 5 },
    );
    expect(layout.placements).toHaveLength(1);
    expect(layout.placements[0].answer).toBe('ALPHA');
  });
});
