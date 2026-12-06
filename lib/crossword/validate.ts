import type { CrosswordLayout } from './types';

export interface CrosswordScore {
  total: number;
  correct: number;
  score: number;
  wrongCells: string[];
  wordsSolved: number;
  wordsTotal: number;
}

export function scoreCrossword(
  layout: CrosswordLayout,
  cells: Record<string, string>,
): CrosswordScore {
  let total = 0;
  let correct = 0;
  const wrongCells: string[] = [];

  for (let r = 0; r < layout.rows; r += 1) {
    for (let c = 0; c < layout.cols; c += 1) {
      const solution = layout.grid[r]?.[c];
      if (!solution) continue;
      total += 1;
      const typed = (cells[`${r},${c}`] ?? '').toUpperCase();
      if (typed === solution) correct += 1;
      else wrongCells.push(`${r},${c}`);
    }
  }

  const wordsSolved = layout.placements.filter((placement) => {
    for (let i = 0; i < placement.length; i += 1) {
      const r = placement.row + (placement.direction === 'down' ? i : 0);
      const c = placement.col + (placement.direction === 'across' ? i : 0);
      if ((cells[`${r},${c}`] ?? '').toUpperCase() !== placement.answer[i]) return false;
    }
    return true;
  }).length;

  return {
    total,
    correct,
    score: total > 0 ? Math.round((correct / total) * 100) : 0,
    wrongCells,
    wordsSolved,
    wordsTotal: layout.placements.length,
  };
}

export function isCrosswordLayout(value: unknown): value is CrosswordLayout {
  if (!value || typeof value !== 'object') return false;
  const layout = value as Partial<CrosswordLayout>;
  return (
    typeof layout.rows === 'number' &&
    typeof layout.cols === 'number' &&
    typeof layout.seed === 'number' &&
    Array.isArray(layout.grid) &&
    Array.isArray(layout.placements) &&
    layout.grid.length === layout.rows &&
    layout.grid.every((row) => Array.isArray(row) && row.length === layout.cols)
  );
}
