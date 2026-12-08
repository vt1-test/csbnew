'use client';

import { useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';

export function CsvImport({ courseId }: { courseId: string }) {
  const inputRef = useRef<HTMLInputElement>(null);
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState(false);

  const upload = async (file: File) => {
    if (file.size > 2 * 1024 * 1024) {
      setError(true);
      setMessage('CSV must be smaller than 2 MB.');
      return;
    }

    setBusy(true);
    setMessage(null);
    setError(false);

    const formData = new FormData();
    formData.append('courseId', courseId);
    formData.append('file', file);

    const response = await fetch('/api/admin/terms/import', { method: 'POST', body: formData });
    const body = (await response.json().catch(() => null)) as
      | { imported?: number; error?: string }
      | null;

    setBusy(false);

    if (!response.ok) {
      setError(true);
      setMessage(body?.error ?? 'Import failed.');
      return;
    }

    setMessage(`Imported ${body?.imported ?? 0} terms.`);
    router.refresh();
  };

  return (
    <div className="flex flex-wrap items-center gap-3 text-sm">
      <input
        ref={inputRef}
        type="file"
        accept=".csv,text/csv"
        className="hidden"
        onChange={(event) => {
          const file = event.target.files?.[0];
          if (file) void upload(file);
          event.target.value = '';
        }}
      />
      <Button
        type="button"
        variant="secondary"
        onClick={() => inputRef.current?.click()}
        disabled={busy}
      >
        {busy ? 'Importing…' : 'Import CSV'}
      </Button>
      <span className="text-xs text-muted">Columns: term, definition, crossword (1/0)</span>
      {message && (
        <span className={`text-xs font-medium ${error ? 'text-rose-600 dark:text-rose-400' : 'text-emerald-700 dark:text-emerald-300'}`}>
          {message}
        </span>
      )}
    </div>
  );
}
