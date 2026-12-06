import { describe, expect, it } from 'vitest';
import { generateQuiz } from '@/lib/quiz/generator';
import { averageBestScore, percentage, scoreMatching } from '@/lib/scoring';

const terms = Array.from({ length: 12 }, (_, index) => ({
  id: `t${index}`,
  course_id: 'c',
  term: `Term ${index}`,
  definition: `Definition ${index}`,
  answer_key: `TERM${index}`,
  sort_order: index,
  crossword_eligible: true,
  created_at: '',
  updated_at: '',
}));

describe('generateQuiz', () => {
  it('produces the requested count with 4 unique options each', () => {
    const questions = generateQuiz(terms, 10, () => 0.5);
    expect(questions).toHaveLength(10);
    questions.forEach((question) => {
      expect(question.options).toHaveLength(4);
      expect(new Set(question.options).size).toBe(4);
      expect(question.options[question.answerIndex]).toBeDefined();
    });
  });

  it('alternates prompt modes', () => {
    const questions = generateQuiz(terms, 4);
    expect(questions.map((question) => question.mode)).toEqual([
      'term-to-def',
      'def-to-term',
      'term-to-def',
      'def-to-term',
    ]);
  });

  it('throws with fewer than 4 terms', () => {
    expect(() => generateQuiz(terms.slice(0, 3))).toThrow();
  });
});

describe('scoring helpers', () => {
  it('rounds percentages and clamps them', () => {
    expect(percentage(2, 3)).toBe(67);
    expect(percentage(0, 0)).toBe(0);
    expect(percentage(5, 3)).toBe(100);
  });

  it('applies the matching penalty', () => {
    expect(scoreMatching(8, 0).score).toBe(100);
    expect(scoreMatching(8, 1).score).toBe(94);
    expect(scoreMatching(8, 20).score).toBe(0);
  });

  it('averages best scores', () => {
    expect(averageBestScore([{ best_score: 80, completed: true }, { best_score: 100, completed: true }])).toBe(90);
    expect(averageBestScore([])).toBe(0);
  });
});
