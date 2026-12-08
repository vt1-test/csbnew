'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';

export function DeleteCourseButton({ courseId, title }: { courseId: string; title: string }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const remove = async () => {
    if (
      !window.confirm(
        `Delete “${title}”? This removes its terms, attempts and certificates. This cannot be undone.`,
      )
    ) {
      return;
    }

    setBusy(true);
    setError(null);

    const response = await fetch('/api/admin/courses', {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id: courseId }),
    });
    const body = (await response.json().catch(() => null)) as { error?: string } | null;
    setBusy(false);

    if (!response.ok) {
      setError(body?.error ?? 'Could not delete the course.');
      return;
    }

    router.push('/admin/courses');
    router.refresh();
  };

  return (
    <div>
      <Button variant="danger" size="sm" onClick={remove} disabled={busy}>
        {busy ? 'Deleting…' : 'Delete course'}
      </Button>
      {error && <p className="mt-2 text-xs font-medium text-rose-600 dark:text-rose-400">{error}</p>}
    </div>
  );
}
