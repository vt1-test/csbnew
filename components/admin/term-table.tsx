'use client';

import { useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import type { Term } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { Dialog } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Toast } from '@/components/ui/toast';
import { TermForm } from '@/components/admin/term-form';

export function TermTable({ courseId, terms }: { courseId: string; terms: Term[] }) {
  const router = useRouter();
  const [query, setQuery] = useState('');
  const [adding, setAdding] = useState(false);
  const [editing, setEditing] = useState<Term | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [toast, setToast] = useState<{ message: string; variant: 'success' | 'error' } | null>(null);

  const filtered = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    if (!normalized) return terms;
    return terms.filter(
      (term) =>
        term.term.toLowerCase().includes(normalized) ||
        term.definition.toLowerCase().includes(normalized),
    );
  }, [terms, query]);

  const remove = async (term: Term) => {
    if (!window.confirm(`Delete “${term.term}”? This cannot be undone.`)) return;
    setBusyId(term.id);
    setToast(null);

    const response = await fetch('/api/admin/terms', {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id: term.id }),
    });
    const body = (await response.json().catch(() => null)) as { error?: string } | null;
    setBusyId(null);

    if (!response.ok) {
      setToast({ message: body?.error ?? 'Could not delete the term.', variant: 'error' });
      return;
    }

    setToast({ message: 'Term deleted.', variant: 'success' });
    router.refresh();
  };

  const toggleCrossword = async (term: Term) => {
    setBusyId(term.id);
    setToast(null);

    const response = await fetch('/api/admin/terms', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id: term.id, crossword_eligible: !term.crossword_eligible }),
    });
    const body = (await response.json().catch(() => null)) as { error?: string } | null;
    setBusyId(null);

    if (!response.ok) {
      setToast({ message: body?.error ?? 'Could not update the term.', variant: 'error' });
      return;
    }

    router.refresh();
  };

  const saved = () => {
    setAdding(false);
    setEditing(null);
    setToast({ message: 'Term saved.', variant: 'success' });
    router.refresh();
  };

  return (
    <div className="space-y-4">
      {toast && (
        <Toast message={toast.message} variant={toast.variant} onClose={() => setToast(null)} />
      )}

      <div className="flex flex-wrap items-center justify-between gap-3">
        <Input
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Search terms or definitions…"
          className="max-w-xs"
          aria-label="Search glossary terms"
        />
        <div className="flex items-center gap-2">
          <span className="text-sm text-muted">{filtered.length} shown</span>
          <Button size="sm" onClick={() => setAdding(true)}>
            Add term
          </Button>
        </div>
      </div>

      <div className="overflow-x-auto rounded border border-line bg-surface">
        <table className="w-full min-w-[720px] text-sm">
          <thead className="border-b border-line bg-canvas text-left text-[11px] uppercase tracking-wide text-muted">
            <tr>
              <th className="px-4 py-3 font-bold">#</th>
              <th className="px-4 py-3 font-bold">Term</th>
              <th className="px-4 py-3 font-bold">Definition</th>
              <th className="px-4 py-3 font-bold">Crossword</th>
              <th className="px-4 py-3 font-bold"></th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((term) => (
              <tr key={term.id} className="border-t border-line align-top first:border-t-0 hover:bg-canvas/60">
                <td className="px-4 py-3.5 tabular-nums text-faint">{term.sort_order}</td>
                <td className="px-4 py-3.5 font-bold text-body">{term.term}</td>
                <td className="max-w-xl px-4 py-3.5 leading-relaxed text-muted">{term.definition}</td>
                <td className="px-4 py-3.5">
                  <button
                    type="button"
                    onClick={() => toggleCrossword(term)}
                    disabled={busyId === term.id}
                    aria-pressed={term.crossword_eligible}
                    className={`rounded-full px-2.5 py-1 text-xs font-bold transition ${
                      term.crossword_eligible
                        ? 'bg-emerald-100 dark:bg-emerald-900 text-emerald-800 dark:text-emerald-300 hover:bg-emerald-200 dark:hover:bg-emerald-800'
                        : 'bg-subtle text-muted hover:bg-line'
                    }`}
                  >
                    {term.crossword_eligible ? 'Eligible' : 'Excluded'}
                  </button>
                </td>
                <td className="whitespace-nowrap px-4 py-3.5 text-right">
                  <Button variant="ghost" size="sm" onClick={() => setEditing(term)}>
                    Edit
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:bg-rose-950"
                    onClick={() => remove(term)}
                    disabled={busyId === term.id}
                  >
                    Delete
                  </Button>
                </td>
              </tr>
            ))}
            {filtered.length === 0 && (
              <tr>
                <td colSpan={5} className="p-8 text-center text-sm text-muted">
                  {terms.length === 0 ? 'No terms yet. Add one or import a CSV.' : 'No terms match your search.'}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <Dialog open={adding} onClose={() => setAdding(false)} title="Add glossary term">
        <TermForm courseId={courseId} onSaved={saved} onCancel={() => setAdding(false)} />
      </Dialog>

      <Dialog open={Boolean(editing)} onClose={() => setEditing(null)} title="Edit glossary term">
        {editing && (
          <TermForm
            courseId={courseId}
            term={editing}
            onSaved={saved}
            onCancel={() => setEditing(null)}
          />
        )}
      </Dialog>
    </div>
  );
}
