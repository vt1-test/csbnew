import type { Term } from '@/lib/types';

export interface QuizQuestion {
  termId: string;
  prompt: string;
  options: string[];
  answerIndex: number;
  mode: 'term-to-def' | 'def-to-term';
}

function shuffle<T>(items: readonly T[], random: () => number): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function generateQuiz(
  terms: Term[],
  count = 10,
  random: () => number = Math.random,
): QuizQuestion[] {
  if (terms.length < 4) throw new Error('Need at least 4 terms to generate a quiz.');

  const selected = shuffle(terms, random).slice(0, Math.max(1, Math.min(count, terms.length)));

  return selected.map((term, index) => {
    const mode: QuizQuestion['mode'] = index % 2 === 0 ? 'term-to-def' : 'def-to-term';
    const answerText = mode === 'term-to-def' ? term.definition : term.term;

    const candidates = shuffle(
      terms.filter((candidate) => {
        if (candidate.id === term.id) return false;
        const candidateText = mode === 'term-to-def' ? candidate.definition : candidate.term;
        return candidateText !== answerText;
      }),
      random,
    );

    const seen = new Set([answerText]);
    const distractors: Term[] = [];

    for (const candidate of candidates) {
      const text = mode === 'term-to-def' ? candidate.definition : candidate.term;
      if (seen.has(text)) continue;
      seen.add(text);
      distractors.push(candidate);
      if (distractors.length === 3) break;
    }

    if (distractors.length < 3) {
      throw new Error('Need at least 4 terms with unique terms and definitions.');
    }

    const pool = shuffle([term, ...distractors], random);

    return {
      termId: term.id,
      mode,
      prompt:
        mode === 'term-to-def'
          ? `Which definition matches “${term.term}”?`
          : `Which term is described by: “${term.definition}”`,
      options: pool.map((item) => (mode === 'term-to-def' ? item.definition : item.term)),
      answerIndex: pool.findIndex((item) => item.id === term.id),
    };
  });
}
