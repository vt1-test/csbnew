import type { CrosswordWord, CrosswordLayout, Placement, Direction } from './types';

/** Mulberry32 seeded PRNG. The same seed always produces the same layout. */
function rng(seed: number) {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function shuffle<T>(items: readonly T[], random: () => number): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

class Grid {
  cells: (string | null)[][];

  constructor(
    public rows: number,
    public cols: number,
  ) {
    this.cells = Array.from({ length: rows }, () =>
      Array.from({ length: cols }, () => null as string | null),
    );
  }

  get(r: number, c: number): string | null | undefined {
    if (r < 0 || c < 0 || r >= this.rows || c >= this.cols) return undefined;
    return this.cells[r][c];
  }

  canPlace(word: string, r: number, c: number, dir: Direction): { ok: boolean; crossings: number } {
    const dr = dir === 'down' ? 1 : 0;
    const dc = dir === 'across' ? 1 : 0;
    const len = word.length;

    if (len === 0) return { ok: false, crossings: 0 };
    if (r < 0 || c < 0) return { ok: false, crossings: 0 };
    if (dir === 'across' && c + len > this.cols) return { ok: false, crossings: 0 };
    if (dir === 'down' && r + len > this.rows) return { ok: false, crossings: 0 };

    // A word may not run into the cell immediately before or after it.
    const before = this.get(r - dr, c - dc);
    if (before !== null && before !== undefined) return { ok: false, crossings: 0 };
    const after = this.get(r + dr * len, c + dc * len);
    if (after !== null && after !== undefined) return { ok: false, crossings: 0 };

    let crossings = 0;

    for (let i = 0; i < len; i += 1) {
      const rr = r + dr * i;
      const cc = c + dc * i;
      const existing = this.get(rr, cc);

      if (existing === word[i]) {
        crossings += 1;
        continue;
      }

      if (existing !== null) return { ok: false, crossings: 0 };

      // New cells may not sit flush against a parallel word.
      const pr = dir === 'across' ? 1 : 0;
      const pc = dir === 'down' ? 1 : 0;
      const above = this.get(rr + pr, cc + pc);
      const below = this.get(rr - pr, cc - pc);
      if ((above ?? null) !== null) return { ok: false, crossings: 0 };
      if ((below ?? null) !== null) return { ok: false, crossings: 0 };
    }

    return { ok: true, crossings };
  }

  place(word: string, r: number, c: number, dir: Direction) {
    const dr = dir === 'down' ? 1 : 0;
    const dc = dir === 'across' ? 1 : 0;
    for (let i = 0; i < word.length; i += 1) {
      this.cells[r + dr * i][c + dc * i] = word[i];
    }
  }
}

export interface GenerateOptions {
  size?: number;
  seed?: number;
  maxAttempts?: number;
}

function emptyLayout(seed: number): CrosswordLayout {
  return { rows: 0, cols: 0, grid: [], placements: [], seed };
}

function cropAndNumber(
  grid: Grid,
  placements: Omit<Placement, 'number'>[],
  seed: number,
): CrosswordLayout {
  let minR = grid.rows;
  let maxR = 0;
  let minC = grid.cols;
  let maxC = 0;

  for (const placement of placements) {
    minR = Math.min(minR, placement.row);
    minC = Math.min(minC, placement.col);
    maxR = Math.max(
      maxR,
      placement.direction === 'down' ? placement.row + placement.length - 1 : placement.row,
    );
    maxC = Math.max(
      maxC,
      placement.direction === 'across' ? placement.col + placement.length - 1 : placement.col,
    );
  }

  const rows = maxR - minR + 1;
  const cols = maxC - minC + 1;
  const cropped: (string | null)[][] = Array.from({ length: rows }, (_, r) =>
    Array.from({ length: cols }, (_, c) => grid.get(r + minR, c + minC) ?? null),
  );

  const shifted = placements
    .map((placement) => ({
      ...placement,
      row: placement.row - minR,
      col: placement.col - minC,
    }))
    .sort((a, b) => a.row - b.row || a.col - b.col || a.direction.localeCompare(b.direction));

  const numberAt = new Map<string, number>();
  let nextNumber = 0;

  const numbered: Placement[] = shifted.map((placement) => {
    const key = `${placement.row},${placement.col}`;
    if (!numberAt.has(key)) {
      nextNumber += 1;
      numberAt.set(key, nextNumber);
    }
    return { ...placement, number: numberAt.get(key)! };
  });

  numbered.sort((a, b) => a.number - b.number || a.direction.localeCompare(b.direction));

  return { rows, cols, grid: cropped, placements: numbered, seed };
}

/**
 * Builds a connected crossword using longest-first placement and seeded restarts.
 * Words that are too long for the grid or duplicate another answer are skipped.
 */
export function generateCrossword(words: CrosswordWord[], opts: GenerateOptions = {}): CrosswordLayout {
  const size = Math.max(5, Math.floor(opts.size ?? 21));
  const seed = opts.seed ?? Math.floor(Math.random() * 1e9);
  const maxAttempts = Math.max(1, opts.maxAttempts ?? 120);
  const random = rng(seed);

  const unique: CrosswordWord[] = [];
  const seen = new Set<string>();

  for (const word of words) {
    const answer = (word.answer ?? '').toUpperCase().replace(/[^A-Z0-9]/g, '');
    if (!answer || answer.length > size || seen.has(answer)) continue;
    seen.add(answer);
    unique.push({ ...word, answer });
  }

  if (unique.length === 0) return emptyLayout(seed);

  let best: { grid: Grid; placements: Omit<Placement, 'number'>[] } | null = null;

  for (let attempt = 0; attempt < maxAttempts; attempt += 1) {
    const grid = new Grid(size, size);
    const order = shuffle(unique, random).sort((a, b) => b.answer.length - a.answer.length);
    const first = order[0];
    const row = Math.floor(size / 2);
    const col = Math.floor((size - first.answer.length) / 2);

    grid.place(first.answer, row, col, 'across');
    const placements: Omit<Placement, 'number'>[] = [
      { ...first, direction: 'across', row, col, length: first.answer.length },
    ];

    for (const word of order.slice(1)) {
      const candidates = new Map<
        string,
        { row: number; col: number; direction: Direction; crossings: number }
      >();

      for (const placement of placements) {
        for (let i = 0; i < placement.length; i += 1) {
          const pr = placement.row + (placement.direction === 'down' ? i : 0);
          const pc = placement.col + (placement.direction === 'across' ? i : 0);
          const letter = grid.get(pr, pc);
          if (!letter) continue;

          for (let j = 0; j < word.answer.length; j += 1) {
            if (word.answer[j] !== letter) continue;

            const direction: Direction = placement.direction === 'across' ? 'down' : 'across';
            const r = direction === 'down' ? pr - j : pr;
            const c = direction === 'across' ? pc - j : pc;
            const result = grid.canPlace(word.answer, r, c, direction);

            if (!result.ok || result.crossings < 1) continue;

            const key = `${r},${c},${direction}`;
            const previous = candidates.get(key);
            if (!previous || result.crossings > previous.crossings) {
              candidates.set(key, { row: r, col: c, direction, crossings: result.crossings });
            }
          }
        }
      }

      if (candidates.size === 0) continue;

      const ranked = [...candidates.values()].sort((a, b) => b.crossings - a.crossings);
      const topScore = ranked[0].crossings;
      const top = ranked.filter((candidate) => candidate.crossings === topScore);
      const pick = top[Math.floor(random() * top.length)];

      grid.place(word.answer, pick.row, pick.col, pick.direction);
      placements.push({
        ...word,
        direction: pick.direction,
        row: pick.row,
        col: pick.col,
        length: word.answer.length,
      });

      if (placements.length === unique.length) break;
    }

    if (!best || placements.length > best.placements.length) {
      best = { grid, placements };
    }

    if (best.placements.length === unique.length) break;
  }

  if (!best || best.placements.length === 0) return emptyLayout(seed);
  return cropAndNumber(best.grid, best.placements, seed);
}
