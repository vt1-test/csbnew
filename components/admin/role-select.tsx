'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import type { UserRole } from '@/lib/types';

export function RoleSelect({ userId, role }: { userId: string; role: UserRole }) {
  const router = useRouter();
  const [value, setValue] = useState<UserRole>(role);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const change = async (nextRole: UserRole) => {
    const previous = value;
    setValue(nextRole);
    setBusy(true);
    setError(null);

    const response = await fetch('/api/admin/users', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ userId, role: nextRole }),
    });

    const body = (await response.json().catch(() => null)) as { error?: string } | null;
    setBusy(false);

    if (!response.ok) {
      setValue(previous);
      setError(body?.error ?? 'Could not change role.');
      return;
    }

    router.refresh();
  };

  return (
    <div>
      <select
        value={value}
        disabled={busy}
        onChange={(event) => change(event.target.value as UserRole)}
        className="rounded border border-line-strong bg-surface px-2 py-1.5 text-sm disabled:opacity-60"
        aria-label="User role"
      >
        <option value="learner">Learner</option>
        <option value="instructor">Instructor</option>
        <option value="admin">Admin</option>
      </select>
      {error && <p className="mt-1 text-xs font-medium text-rose-600 dark:text-rose-400">{error}</p>}
    </div>
  );
}
