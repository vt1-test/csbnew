import { describe, expect, it } from 'vitest';
import { scoreCrossword } from '@/lib/crossword/validate';
import type { CrosswordLayout } from '@/lib/crossword/types';

const layout: CrosswordLayout = {
  rows: 1,
  cols: 3,
  seed: 1,
  grid: [['C', 'A', 'T']],
  placements: [
    {
      termId: 'x',
      answer: 'CAT',
      clue: 'Feline',
      number: 1,
      direction: 'across',
      row: 0,
      col: 0,
      length: 3,
    },
  ],
};

describe('scoreCrossword', () => {
  it('is case-insensitive', () => {
    expect(scoreCrossword(layout, { '0,0': 'c', '0,1': 'a', '0,2': 't' }).score).toBe(100);
  });

  it('reports wrong cells', () => {
    const result = scoreCrossword(layout, { '0,0': 'C', '0,1': 'O', '0,2': 'T' });
    expect(result.score).toBe(67);
    expect(result.wrongCells).toEqual(['0,1']);
    expect(result.wordsSolved).toBe(0);
  });

  it('scores an empty grid at zero', () => {
    expect(scoreCrossword(layout, {}).score).toBe(0);
  });
});
