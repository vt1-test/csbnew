'use client';

import { useState } from 'react';
import type { Term } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { Field, Input, Textarea } from '@/components/ui/input';

export function TermForm({
  courseId,
  term,
  onSaved,
  onCancel,
}: {
  courseId: string;
  term?: Term;
  onSaved: () => void;
  onCancel: () => void;
}) {
  const [form, setForm] = useState({
    term: term?.term ?? '',
    definition: term?.definition ?? '',
    crossword_eligible: term?.crossword_eligible ?? true,
  });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    setBusy(true);
    setError(null);

    const response = await fetch('/api/admin/terms', {
      method: term ? 'PATCH' : 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        id: term?.id,
        courseId,
        term: form.term.trim(),
        definition: form.definition.trim(),
        crossword_eligible: form.crossword_eligible,
      }),
    });

    const body = (await response.json().catch(() => null)) as { error?: string } | null;
    setBusy(false);

    if (!response.ok) {
      setError(body?.error ?? 'Could not save this term.');
      return;
    }

    onSaved();
  };

  return (
    <form onSubmit={submit} className="space-y-4">
      <Field label="Term" htmlFor="term">
        <Input
          id="term"
          value={form.term}
          onChange={(event) => setForm({ ...form, term: event.target.value })}
          placeholder="Active Listening"
          required
        />
      </Field>

      <Field label="Definition" htmlFor="definition">
        <Textarea
          id="definition"
          rows={4}
          value={form.definition}
          onChange={(event) => setForm({ ...form, definition: event.target.value })}
          placeholder="A clear, original definition written for learners."
          required
        />
      </Field>

      <label className="flex items-center gap-2 text-sm font-medium text-body-soft">
        <input
          type="checkbox"
          checked={form.crossword_eligible}
          onChange={(event) => setForm({ ...form, crossword_eligible: event.target.checked })}
          className="h-4 w-4 rounded border-line-strong"
        />
        Include in the crossword
      </label>

      {error && (
        <p className="rounded bg-rose-50 dark:bg-rose-950 px-3 py-2 text-sm text-rose-700" role="alert">
          {error}
        </p>
      )}

      <div className="flex justify-end gap-2">
        <Button type="button" variant="ghost" onClick={onCancel} disabled={busy}>
          Cancel
        </Button>
        <Button type="submit" disabled={busy}>
          {busy ? 'Saving…' : term ? 'Save term' : 'Add term'}
        </Button>
      </div>
    </form>
  );
}
