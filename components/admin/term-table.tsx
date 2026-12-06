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
          <span className="text-sm text-slate-500">{filtered.length} shown</span>
          <Button size="sm" onClick={() => setAdding(true)}>
            Add term
          </Button>
        </div>
      </div>

      <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
        <table className="w-full min-w-[720px] text-sm">
          <thead className="bg-slate-50 text-left text-xs uppercase tracking-wide text-slate-500">
            <tr>
              <th className="p-3 font-semibold">#</th>
              <th className="p-3 font-semibold">Term</th>
              <th className="p-3 font-semibold">Definition</th>
              <th className="p-3 font-semibold">Crossword</th>
              <th className="p-3 font-semibold"></th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((term) => (
              <tr key={term.id} className="border-t border-slate-100 align-top">
                <td className="p-3 text-slate-400">{term.sort_order}</td>
                <td className="p-3 font-semibold text-slate-800">{term.term}</td>
                <td className="max-w-xl p-3 leading-relaxed text-slate-600">{term.definition}</td>
                <td className="p-3">
                  <button
                    type="button"
                    onClick={() => toggleCrossword(term)}
                    disabled={busyId === term.id}
                    aria-pressed={term.crossword_eligible}
                    className={`rounded-full px-2.5 py-1 text-xs font-semibold transition ${
                      term.crossword_eligible
                        ? 'bg-emerald-100 text-emerald-800 hover:bg-emerald-200'
                        : 'bg-slate-100 text-slate-500 hover:bg-slate-200'
                    }`}
                  >
                    {term.crossword_eligible ? 'Eligible' : 'Excluded'}
                  </button>
                </td>
                <td className="whitespace-nowrap p-3 text-right">
                  <Button variant="ghost" size="sm" onClick={() => setEditing(term)}>
                    Edit
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="text-rose-600 hover:bg-rose-50"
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
                <td colSpan={5} className="p-8 text-center text-sm text-slate-500">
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
