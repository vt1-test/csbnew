export type Direction = 'across' | 'down';

export interface CrosswordWord {
  termId: string;
  answer: string;
  clue: string;
}

export interface Placement {
  termId: string;
  answer: string;
  clue: string;
  number: number;
  direction: Direction;
  row: number;
  col: number;
  length: number;
}

export interface CrosswordLayout {
  rows: number;
  cols: number;
  grid: (string | null)[][];
  placements: Placement[];
  seed: number;
}

export interface CrosswordState {
  cells: Record<string, string>;
  checked: boolean;
}
