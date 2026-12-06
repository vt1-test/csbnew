'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';

export function CrosswordPanel({ courseId }: { courseId: string }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState(false);

  const generate = async () => {
    setBusy(true);
    setMessage(null);
    setError(false);

    const response = await fetch('/api/crossword/generate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ courseId, save: true }),
    });
    const body = (await response.json().catch(() => null)) as
      | { placed?: number; requested?: number; error?: string }
      | null;
    setBusy(false);

    if (!response.ok) {
      setError(true);
      setMessage(body?.error ?? 'Could not generate the crossword.');
      return;
    }

    setMessage(`Saved a layout with ${body?.placed ?? 0} of ${body?.requested ?? 0} eligible words.`);
    router.refresh();
  };

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
      <h2 className="font-semibold text-slate-900">Crossword layout</h2>
      <p className="mt-1 text-xs leading-relaxed text-slate-500">
        Generates a stable 21×21 layout from the terms marked as crossword-eligible and makes it the
        active puzzle.
      </p>
      <Button className="mt-4" size="sm" variant="secondary" onClick={generate} disabled={busy}>
        {busy ? 'Generating…' : 'Generate and save'}
      </Button>
      {message && (
        <p className={`mt-3 text-xs font-medium ${error ? 'text-rose-600' : 'text-emerald-700'}`}>
          {message}
        </p>
      )}
    </div>
  );
}
