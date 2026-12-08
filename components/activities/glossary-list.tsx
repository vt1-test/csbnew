'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import type { Term } from '@/lib/types';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';

export function GlossaryList({ terms, courseSlug }: { terms: Term[]; courseSlug: string }) {
  const [query, setQuery] = useState('');
  const [letter, setLetter] = useState<string | null>(null);

  const letters = useMemo(
    () =>
      [...new Set(terms.map((term) => term.term.charAt(0).toUpperCase()))].sort((a, b) =>
        a.localeCompare(b),
      ),
    [terms],
  );

  const filtered = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    return terms.filter((term) => {
      const matchesLetter = !letter || term.term.toUpperCase().startsWith(letter);
      const matchesQuery =
        !normalized ||
        term.term.toLowerCase().includes(normalized) ||
        term.definition.toLowerCase().includes(normalized);
      return matchesLetter && matchesQuery;
    });
  }, [terms, query, letter]);

  return (
    <div>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="w-full sm:max-w-sm">
          <label htmlFor="glossary-search" className="sr-only">
            Search the glossary
          </label>
          <Input
            id="glossary-search"
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search terms and definitions…"
          />
        </div>
        <p className="text-sm text-muted" aria-live="polite">
          {filtered.length} of {terms.length} terms
        </p>
      </div>

      <div className="mt-4 flex flex-wrap gap-1.5" aria-label="Filter by first letter">
        <button
          type="button"
          onClick={() => setLetter(null)}
          className={`rounded-full px-3 py-1 text-xs font-bold transition ${
            letter === null
              ? 'bg-brand-600 text-white'
              : 'bg-surface text-muted ring-1 ring-line hover:bg-canvas'
          }`}
        >
          All
        </button>
        {letters.map((item) => (
          <button
            key={item}
            type="button"
            onClick={() => setLetter(item === letter ? null : item)}
            aria-pressed={letter === item}
            className={`rounded-full px-3 py-1 text-xs font-bold transition ${
              letter === item
                ? 'bg-brand-600 text-white'
                : 'bg-surface text-muted ring-1 ring-line hover:bg-canvas'
            }`}
          >
            {item}
          </button>
        ))}
      </div>

      <div className="mt-6 grid gap-3 sm:grid-cols-2">
        {filtered.map((term) => (
          <article key={term.id} className="rounded border border-line bg-surface p-4">
            <div className="flex items-start justify-between gap-2">
              <h2 className="font-bold text-body">{term.term}</h2>
              {term.crossword_eligible && <Badge variant="info">Crossword</Badge>}
            </div>
            <p className="mt-2 text-sm leading-relaxed text-muted">{term.definition}</p>
          </article>
        ))}
      </div>

      {filtered.length === 0 && (
        <p className="mt-8 rounded border border-dashed border-line-strong p-8 text-center text-sm text-muted">
          No terms match that search.
        </p>
      )}

      <div className="mt-8 rounded border border-accent-line bg-accent-soft p-5">
        <h2 className="font-bold text-accent-strong">Ready to test yourself?</h2>
        <p className="mt-1 text-sm text-accent-strong">
          Move on to flash cards or the quiz once you have reviewed the glossary.
        </p>
        <Link
          href={`/courses/${courseSlug}/flashcards`}
          className="mt-3 inline-block rounded bg-brand-600 px-4 py-2.5 text-sm font-bold text-white transition hover:bg-brand-700"
        >
          Open flash cards
        </Link>
      </div>
    </div>
  );
}
