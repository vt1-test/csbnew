import { clamp } from '@/lib/utils';

export interface ScoreResult {
  score: number;
  correct: number;
  total: number;
}

export function percentage(correct: number, total: number): number {
  if (!Number.isFinite(correct) || !Number.isFinite(total) || total <= 0) return 0;
  return clamp(Math.round((correct / total) * 100));
}

export function hasPassed(score: number, passMark: number): boolean {
  return score >= passMark;
}

export function scoreQuiz(correct: number, total: number): ScoreResult {
  return { score: percentage(correct, total), correct, total };
}

export function scoreFlashcards(known: number, total: number): ScoreResult {
  return { score: percentage(known, total), correct: known, total };
}

export function scoreMatching(total: number, misses: number): ScoreResult {
  if (total <= 0) return { score: 0, correct: 0, total: 0 };
  const penalty = (Math.max(0, misses) / total) * 50;
  return { score: clamp(Math.round(100 - penalty)), correct: total, total };
}

export function scoreAdventure(defeated: number, total: number): ScoreResult {
  return { score: percentage(defeated, total), correct: defeated, total };
}

export function averageBestScore(
  rows: Array<{ best_score: number; completed: boolean }>,
): number {
  if (rows.length === 0) return 0;
  const total = rows.reduce((sum, row) => sum + row.best_score, 0);
  return Math.round(total / rows.length);
}
